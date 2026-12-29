// Exercise the real form's submit callback offline, including clicks before a rerender.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const {webcrypto} = require('node:crypto');
const {setImmediate: tick} = require('node:timers/promises');

const filename = join(__dirname, '../app/enquiry-form.tsx');
const script = new vm.Script(ts.transpileModule(readFileSync(filename, 'utf8'), {
  fileName:filename, compilerOptions:{jsx:ts.JsxEmit.ReactJSX, target:ts.ScriptTarget.ES2022,
    module:ts.ModuleKind.CommonJS, esModuleInterop:true},
}).outputText, {filename});
const firstVisit = {source:'google_ads', landing:'/our-services'};
const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

function find(element, type) {
  if (Array.isArray(element)) return element.flatMap(item=>find(item,type));
  if (!element?.props) return [];
  return [...(element.type===type ? [element.props] : []), ...find(element.props.children,type)];
}

async function setup(kind) {
  const slots = [], effects = [], requests = [];
  let cursor, first = true;
  const react = {
    useState(initial) {
      const i=cursor++;
      if (first) slots[i]=typeof initial==='function' ? initial() : initial;
      return [slots[i], v=>{slots[i]=typeof v==='function' ? v(slots[i]) : v;}];
    },
    useRef(initial) { return slots[cursor++] ??= {current:initial}; },
    useEffect(effect) { if (first) effects.push(effect); },
  };
  const modules = {
    react, 'react/jsx-runtime':require('react/jsx-runtime'), './ui-icon':()=>null,
    './our-services/service-data':require('../app/our-services/service-data.ts'),
    './attribution':{readAttribution:()=>({...firstVisit})},
  };
  const location = new URL(kind==='contact' ? '/contact' :
    '/make-a-referral?path=professional&support=support-coordination', 'https://test.invalid');
  const exports = {};
  script.runInNewContext({
    exports, require:key=>{assert.ok(Object.hasOwn(modules,key),key);return modules[key];},
    window:{location,crypto:webcrypto}, crypto:webcrypto, URLSearchParams,
    FormData:class extends Map { constructor(form) {super(Object.entries(form));} },
    fetch(url,options={}) {
      assert.equal(url,'/api/enquiry');
      if (!options.method || options.method==='GET') return Promise.resolve(Response.json({available:true}));
      assert.equal(options.method,'POST');
      const {promise,resolve,reject}=Promise.withResolvers();
      requests.push({body:JSON.parse(options.body),reject,
        reply:(status,data)=>resolve(Response.json(data,{status}))});
      return promise;
    },
  });
  function render() {
    cursor=0;
    const tree=exports.default({kind});
    first=false;
    for (const effect of effects.splice(0)) effect();
    return {
      form:find(tree,'form')[0],
      button:find(tree,'button').find(item=>item.type==='submit'),
      status:find(tree,'p').find(item=>item.role==='status')?.children,
    };
  }
  render();
  await tick();
  assert.equal(render().button.disabled,false);
  const fields={name:'Offline fixture',contact:'qa@example.invalid',consent:'on',message:'Initial question'};
  if (kind==='referral') fields.permission='on';
  const event={preventDefault(){}, currentTarget:fields};
  return {render, requests, fields, event};
}

for (const kind of ['contact','referral']) {
  test(kind+': fast double submit, network failure, pending and accepted retry',async()=>{
    const {render,requests,event}=await setup(kind);
    const submit=render().form.onSubmit;
    const pending=[submit(event),submit(event)];
    await tick();
    assert.equal(requests.length,1);
    assert.equal(render().button.disabled,true);
    const {body}=requests[0];
    assert.match(body.submissionId,uuid);
    assert.deepEqual(body.attribution,firstVisit);
    assert.equal(body.kind,kind);
    if (kind==='referral') {
      assert.equal(body.path,'professional');
      assert.equal(body.permission,true);
      assert.match(body.service,/Support Coordination/);
    }
    requests[0].reject(new Error('Offline'));
    await Promise.all(pending);
    assert.equal(render().button.disabled,false);
    assert.ok(render().status);
    const retry=render().form.onSubmit(event);
    await tick();
    assert.equal(requests[1].body.submissionId,body.submissionId);
    requests[1].reply(409,{accepted:false,message:'Checking delivery'});
    await retry;
    assert.equal(render().button.disabled,false);
    assert.equal(render().status,'Checking delivery');
    const final=render().form.onSubmit(event);
    await tick();
    assert.equal(requests[2].body.submissionId,body.submissionId);
    requests[2].reply(200,{accepted:true,message:'Delivered'});
    await final;
    assert.equal(render().form,undefined);
    assert.equal(render().status,'Delivered');
    assert.equal(requests.length,3);
  });

  test(kind+': edited content gets a fresh ID, unconfirmed 200 keeps form visible',async()=>{
    const {render,requests,event,fields}=await setup(kind);
    const first=render().form.onSubmit(event);
    await tick();
    requests[0].reply(200,{accepted:false,message:'Awaiting confirmation'});
    await first;
    assert.equal(render().button.disabled,false);
    fields.message='Updated question';
    const edited=render().form.onSubmit(event);
    await tick();
    assert.equal(requests[1].body.message,fields.message);
    assert.match(requests[1].body.submissionId,uuid);
    assert.notEqual(requests[1].body.submissionId,requests[0].body.submissionId);
    assert.deepEqual(requests[1].body.attribution,firstVisit);
    requests[1].reply(200,{accepted:true,message:'Delivered'});
    await edited;
    assert.equal(render().form,undefined);
  });
}
