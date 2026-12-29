import {get, put} from '@vercel/blob';
import {createHmac, randomUUID} from 'node:crypto';

// A single small ledger makes the reservation and the two counters transactional
// across function instances. Never write the message, IP or contact details here.
const file = 'enquiries/v1.json';
const day = 86_400_000;
const melbourne = new Intl.DateTimeFormat('sv-SE', {timeZone:'Australia/Melbourne'});
type State = 'pending'|'accepted'|'unknown';
type Receipt = {key:string; fingerprint:string; owner:string; time:number; state:State};
type Ledger = {
  version:1; salt:string; recent:Receipt[];
  totals:Record<string, Record<string,number>>;
};
type Decision = 'send'|'replay'|'conflict'|'pending'|'unknown'|'saved';
type Change = {result:Decision; write?:boolean};
const wait = (ms:number) => new Promise(resolve=>setTimeout(resolve,ms));

async function current() {
  const blob = await get(file,{access:'private', useCache:false, abortSignal:AbortSignal.timeout(4500)});
  if (!blob || blob.statusCode!==200 || !blob.blob.etag) throw new Error('Missing receipt store');
  const data: Ledger = await new Response(blob.stream).json();
  if (data.version!==1 || !data.salt || !Array.isArray(data.recent) || !data.totals)
    throw new Error('Invalid receipt store');
  return {data,etag:blob.blob.etag};
}

export async function ready() {
  try { await current(); return true; } catch { return false; }
}

// On a version conflict or a lost response, re-read before deciding again.
// Only the holder of a fresh server nonce may start the SMTP operation.
async function update(change:(data: Ledger,now:number)=>Change): Promise<Decision> {
  const started=Date.now();
  for (let attempt=0;attempt<5;attempt++) {
    try {
      const {data,etag} = await current();
      const now = Date.now();
      data.recent = data.recent.filter(row=>row.time>now-2*day);
      for (const date of Object.keys(data.totals))
        if (date<melbourne.format(now-89*day)) delete data.totals[date];
      const action = change(data,now);
      if (!action.write) return action.result;
      await put(file,JSON.stringify(data),{access:'private',contentType:'application/json',
        addRandomSuffix:false,allowOverwrite:true,ifMatch:etag,abortSignal:AbortSignal.timeout(4500)});
      return action.result;
    } catch (error) {
      if (attempt===4 || Date.now()-started>9000) throw error;
      await wait(40*(attempt+1)+Math.random()*65);
    }
  }
  throw new Error('Receipt contention');
}

export async function reserve(id:string, canonical:string) {
  const owner = randomUUID();
  const result = await update((ledger,now)=>{
    const digest = (text:string)=>createHmac('sha256',ledger.salt).update(text).digest('hex');
    const fingerprint = digest('body:'+canonical);
    // Older, already open tabs can lack the browser retry key.
    const key = digest('request:'+(id||owner));
    const sameKey = ledger.recent.find(row=>row.key===key);
    if (sameKey && sameKey.fingerprint!==fingerprint) return {result:'conflict'};
    const row = sameKey || ledger.recent.find(item=>item.fingerprint===fingerprint &&
      (item.state==='accepted' ? now-item.time<10*60_000 : true));
    if (row) {
      if (row.owner===owner && row.state==='pending') return {result:'send'};
      if (row.state==='accepted') return {result:'replay'};
      return {result:row.state==='pending' && now-row.time<60_000 ? 'pending' : 'unknown'};
    }
    ledger.recent.push({key,fingerprint,owner,time:now,state:'pending'});
    return {result:'send',write:true};
  });
  return {owner,result};
}

type Count = {kind:'contact'|'referral';source:string;landing:string};
export async function finish(owner:string, outcome:'accepted'|'rejected'|'unknown', event?:Count) {
  await update((data,now)=>{
    const index=data.recent.findIndex(row=>row.owner===owner);
    if (index<0 && outcome==='rejected') return {result:'saved'};
    if (index<0) throw new Error('Reservation expired');
    const row=data.recent[index];
    if (row.state!=='pending') return {result:'saved'};
    if (outcome==='rejected') data.recent.splice(index,1);
    else row.state=outcome;
    if (outcome==='accepted' && event) {
      const bucket=data.totals[melbourne.format(now)]??={};
      const key=[event.kind,event.source,event.landing].join('|');
      bucket[key]=(bucket[key]||0)+1;
    }
    return {result:'saved',write:true};
  });
}
