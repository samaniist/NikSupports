// Run with Node 24, no browser or network required.
const {test,afterEach} = require('node:test');
const assert = require('node:assert/strict');
const {readAttribution, sanitizeAttribution} = require('../app/attribution.ts');
const unknown = {source:'unknown',landing:'unknown'};
const origin = 'https://www.niksupports.com';

function tab(path, referrer='') {
  const values = new Map();
  global.window = {navigator:{}, location:new URL(path,origin), sessionStorage:{
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value),
    removeItem:key=>values.delete(key),
  }};
  global.document = {referrer};
  return values;
}
afterEach(()=>{ delete global.window; delete global.document; });

test('SSR and invalid POST values are safe, untrusted keys never propagate',()=>{
  assert.deepEqual(readAttribution(),unknown);
  for(const item of [undefined,null,[],1,'x',{}, {source:'organic',landing:'/contact?email=private'},
      {source:['campaign'],landing:'/feedback-and-complaints'}, {source:'constructor',landing:'https://example.com/'}])
    assert.deepEqual(sanitizeAttribution(item),unknown);
  assert.deepEqual(sanitizeAttribution({source:'campaign',landing:'/',freeText:'secret'}),{source:'campaign',landing:'/'});
});

test('first touch survives internal links, form roles, reload and repeated reads',()=>{
  const values = tab('/our-services?foo=secret#specialist','https://www.google.com.au/search?q=secret');
  const first = {source:'google_referral',landing:'/our-services'};
  assert.deepEqual(readAttribution(),first);
  for(const path of ['/?support=private#start-a-conversation','/make-a-referral?path=someone','/contact?utm_medium=ppc']){
    document.referrer=window.location.href;
    window.location=new URL(path,origin);
    assert.deepEqual(readAttribution(),first);
  }
  assert.deepEqual([...values.values()].map(s=>JSON.parse(s)),[first]);
  tab('/contact');
  assert.deepEqual(readAttribution(),{source:'direct_or_unreported',landing:'/contact'});
});

test('only coarse campaign categories, no click IDs, tags, fragments or referrer URLs',()=>{
  for (const [query,source] of [
    ['gclid=secret','google_ads'],['wbraid=secret','google_ads'],['gbraid=secret','google_ads'],
    ['utm_medium=CPC&utm_source=Google&utm_term=secret','google_ads'],
    ['utm_medium=paid_social&utm_campaign=secret','paid_campaign'],['msclkid=secret','paid_campaign'],
    ['utm_campaign=secret','campaign'],['utm_source=secret','campaign'],
    ['gclid=&utm_source=','google_referral'],['fbclid=secret','google_referral']
  ]) {
    const values=tab('/service-areas?'+query+'#secret','https://google.com/?q=secret');
    const result={source,landing:'/service-areas'};
    assert.deepEqual(readAttribution(),result);
    assert.deepEqual([...values.values()].map(s=>JSON.parse(s)),[result]);
  }
});

test('no fabricated organic or internal source and no unlisted path',()=>{
  tab('/unlisted/secret','https://www.google.com.example.org/?source=secret');
  assert.deepEqual(readAttribution(),{source:'external_referral',landing:'unknown'});
  for(const ref of [origin+'/contact','https://niksupports.com/','broken','data:text/html,test']){
    tab('/make-a-referral',ref);
    assert.deepEqual(readAttribution(),unknown);
  }
});

test('privacy controls suppress both values and clear any earlier measurement',()=>{
  for(const signal of [{doNotTrack:'1'},{doNotTrack:'yes'},{globalPrivacyControl:true}]){
    const values=tab('/?gclid=secret');
    assert.equal(readAttribution().source,'google_ads');
    Object.assign(window.navigator,signal);
    assert.deepEqual(readAttribution(),unknown);
    assert.equal(values.size,0);
    assert.deepEqual(readAttribution(),unknown);
    assert.equal(values.size,0);
  }
});

test('storage blocked, full, tampered or corrupt has safe fallbacks',()=>{
  tab('/');
  Object.defineProperty(window,'sessionStorage',{get:()=>{throw new Error('denied')}});
  assert.deepEqual(readAttribution(),unknown);
  tab('/');
  window.sessionStorage.setItem=()=>{throw new Error('quota')};
  assert.deepEqual(readAttribution(),unknown);
  tab('/');
  window.sessionStorage.getItem=()=>'{';
  assert.deepEqual(readAttribution(),unknown);
  window.sessionStorage.getItem=()=>'{"source":"secret","landing":"/malformed?x=y","contact":"secret"}';
  assert.deepEqual(readAttribution(),unknown);
});
