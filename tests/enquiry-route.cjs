// Real route and receipt code. Only the private object store and mail transport
// are substituted. Each worker uses a different module instance.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const ts = require('typescript');
const {setTimeout: delay} = require('node:timers/promises');
const scripts={};
function load(name, deps, events, env) {
  const file=path.join(__dirname,'../app/api/enquiry',name+'.ts');
  scripts[name]??=new vm.Script(ts.transpileModule(fs.readFileSync(file,'utf8'),{
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}
  }).outputText,{filename:file});
  const exports={};
  scripts[name].runInNewContext({
    exports, Response, URL, AbortSignal, process:{env}, require:k=>{
      if(!Object.hasOwn(deps,k)) throw Error('Unexpected dependency '+k);
      return deps[k];
    }, setTimeout:(fn,ms)=>setTimeout(fn,Math.min(7,ms)),
    console:{info:(...args)=>events.push(args),error:()=>{}},
  });
  return exports;
}
function setup() {
  const h={ledger:{version:1,salt:'test-only',recent:[],totals:{}},serial:1,mail:[],events:[],
    accept:async m=>({accepted:[m.to,m.bcc]}), env:{NIK_GMAIL_APP_PASSWORD:'mock',VERCEL_ENV:'production'}};
  const store={
    async get(p,o){
      assert.equal(p,'enquiries/v1.json');assert.equal(o.access,'private');assert.equal(o.useCache,false);
      if(h.failedReads>0){h.failedReads--;throw Error('offline');}
      if(h.down)return null;
      const snapshot=JSON.stringify(h.ledger),etag=String(h.serial);
      await delay(1);
      return {statusCode:200,blob:{etag},stream:new Response(snapshot).body};
    },
    async put(p,value,o){
      assert.equal(p,'enquiries/v1.json');assert.equal(o.access,'private');
      assert.equal(o.addRandomSuffix,false);assert.equal(o.allowOverwrite,true);
      if(o.ifMatch!==String(h.serial))throw Error('concurrent writer');
      h.serial++;h.ledger=JSON.parse(value);
      if(h.lostAck===h.serial)throw Error('ack lost after successful write');
    }
  };
  h.worker=()=>{
    const receipts=load('receipts',{'@vercel/blob':store,'node:crypto':crypto},h.events,h.env);
    const api=load('route',{'./receipts':receipts,'../../attribution':require('../app/attribution.ts'),
      nodemailer:{createTransport(){return {sendMail:async m=>{h.mail.push(m);return h.accept(m)}}}}
    },h.events,h.env);
    const url='https://www.niksupports.com/api/enquiry';
    return {
      get:async (q='')=>(await api.GET(new Request(url+q))).json(),
      post:async (body,headers={})=>{
        const r=await api.POST(new Request(url,{method:'POST',headers,body:JSON.stringify(body)}));
        return {code:r.status,...await r.json()};
      }
    };
  };
  h.totals=()=>Object.values(h.ledger.totals).flatMap(d=>Object.values(d)).reduce((a,b)=>a+b,0);
  return h;
}
const sample=(kind='contact')=>({kind,path:'self',method:'phone',contact:'0400000012',name:'Synthetic fixture',
  message:'Private body',consent:true,submissionId:crypto.randomUUID(),
  attribution:{source:'google_referral',landing:'/our-services'}});
for(const kind of ['contact','referral']){
  test(kind+': 8 parallel workers and retry make one delivery and one count',async()=>{
    const h=setup(), data=sample(kind);
    const results=await Promise.all(Array.from({length:8},(_,i)=>h.worker().post({
      ...data,submissionId:i===1?undefined:i===2?crypto.randomUUID():data.submissionId
    })));
    assert.equal(results.filter(x=>x.accepted&&!x.replayed).length,1);
    assert.ok(results.every(x=>x.accepted || x.code===409));
    assert.equal((await h.worker().post(data)).replayed,true);
    assert.equal(h.mail.length,1);assert.equal(h.totals(),1);assert.equal(h.events.length,1);
    assert.match(h.mail[0].text,/Visit source: google_referral/);
    assert.match(h.mail[0].text,/First page: \/our-services/);
    assert.equal(Object.values(h.ledger.totals)[0][kind+'|google_referral|/our-services'],1);
    for(const val of [data.name,data.contact,data.message,data.submissionId])
      assert.ok(!JSON.stringify([h.ledger,h.events]).includes(val));
    assert.equal((await h.worker().post({...data,message:'changed'})).code,409);
  });
}
test('distinct legitimate requests survive concurrent writes',async()=>{
  const h=setup();
  const a=sample(),b=sample('referral');
  assert.ok((await Promise.all([h.worker().post(a),h.worker().post(b)])).every(x=>x.accepted));
  assert.equal(h.totals(),2);
});
test('retries while pending do not report success',async()=>{
  const h=setup(), a=sample(), hold=Promise.withResolvers(), began=Promise.withResolvers();
  h.accept=async m=>{began.resolve();await hold.promise;return {accepted:[m.to]}};
  const first=h.worker().post(a);await began.promise;
  assert.equal((await h.worker().post(a)).code,409);
  assert.equal(h.totals(),0);hold.resolve();assert.ok((await first).accepted);
});
test('copy-only delivery and definitive SMTP rejection can be retried',async()=>{
  const h=setup(),a=sample();
  h.accept=async m=>({accepted:[m.bcc]});
  assert.equal((await h.worker().post(a)).code,502);
  h.accept=async()=>{throw Object.assign(Error(),{responseCode:550})};
  assert.equal((await h.worker().post(a)).code,502);
  assert.equal(h.totals(),0);assert.equal(h.events.length,0);
  h.accept=async m=>({accepted:[m.to]});
  assert.ok((await h.worker().post(a)).accepted);
  assert.equal(h.totals(),1);
});
test('timeout never causes resending an ambiguous delivery',async()=>{
  const h=setup(),a=sample();
  h.accept=async()=>{throw Object.assign(Error(),{code:'ETIMEDOUT'})};
  assert.equal((await h.worker().post(a)).code,502);
  assert.equal((await h.worker().post(a)).code,409);
  assert.equal(h.mail.length,1);assert.equal(h.totals(),0);
});
test('lost storage acknowledgements and transient read fault are idempotent',async()=>{
  for(const n of [2,3]){
    const h=setup();h.lostAck=n;
    h.accept=async m=>{h.failedReads=1;return {accepted:[m.to]}};
    assert.ok((await h.worker().post(sample())).accepted);
    assert.equal(h.mail.length,1);assert.equal(h.totals(),1);
  }
});
test('missing private store fails closed, feedback remains available and untracked',async()=>{
  const h=setup(),w=h.worker();h.down=true;
  assert.equal((await w.get()).available,false);
  assert.equal((await w.post(sample())).code,503);
  assert.equal(h.mail.length,0);
  assert.equal((await w.get('?kind=feedback')).available,true);
  const x={kind:'feedback',method:'none',path:'suggestion',message:'fixture',consent:true};
  assert.equal((await w.post(x)).code,200);
  assert.equal(h.mail[0].bcc,undefined);assert.doesNotMatch(h.mail[0].text,/Visit source/);
  assert.equal(h.totals(),0);
});
test('post-send outage holds receipt without repeating mail',async()=>{
  const h=setup(),a=sample();h.accept=async m=>{h.down=true;return {accepted:[m.to]}};
  assert.equal((await h.worker().post(a)).code,503);h.down=false;
  assert.equal((await h.worker().post(a)).code,409);assert.equal(h.mail.length,1);
});
test('invalid input, tests, no consent and preview are excluded',async()=>{
  const h=setup(),a=sample('referral');
  for(const x of [{test:true},{isTest:true},{submissionId:'bad'},{method:'email',contact:'demo@example.org'},
    {consent:false},{path:'professional',permission:false},{website:'spam'},{method:'email',contact:'bad'}])
    assert.equal((await h.worker().post({...a,...x})).code,400);
  assert.equal((await h.worker().post(a,{origin:'https://test.invalid'})).code,403);
  h.env.VERCEL_ENV='preview';
  assert.equal((await h.worker().post(a)).code,503);
  assert.equal(h.mail.length,0);assert.equal(h.totals(),0);
});
test('gpc, dnt, or malicious attribution retain no user strings',async()=>{
  for(const hdr of [{dnt:'1'},{'sec-gpc':'1'},{}]){
    const h=setup(),a=sample();
    if(!Object.keys(hdr).length)a.attribution={source:'fake',landing:'/?private',other:'irrelevant'};
    assert.ok((await h.worker().post(a,hdr)).accepted);
    assert.equal(Object.values(h.ledger.totals)[0]['contact|unknown|unknown'],1);
    assert.match(h.mail[0].text,/Visit source: unknown/);
    assert.doesNotMatch(h.mail[0].text,/irrelevant|fake|\?private/);
  }
});
