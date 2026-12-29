// Production build gate. No enquiry or email is created by this check.
import {get,put,del,BlobPreconditionFailedError} from '@vercel/blob';
import {randomBytes,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';

if(process.env.VERCEL_ENV==='production') {
  if(!process.env.NIK_GMAIL_APP_PASSWORD || !process.env.BLOB_STORE_ID)
    throw new Error('Missing mail or private storage configuration');
  const opts={abortSignal:AbortSignal.timeout(45000),access:'private',addRandomSuffix:false,contentType:'application/json'};
  const read=async pathname=>{
    const f=await get(pathname,{access:'private',useCache:false,abortSignal:opts.abortSignal});
    if(!f) return null;
    assert.equal(f.statusCode,200);
    assert.ok(f.blob.etag);
    return {etag:f.blob.etag,body:await new Response(f.stream).json()};
  };
  const path='checks/'+randomUUID()+'.json';
  const probe=await put(path,'{"sequence":0}',{...opts,allowOverwrite:false});
  try {
    const {etag}=await read(path);
    const write=sequence=>put(path,JSON.stringify({sequence}),{...opts,allowOverwrite:true,ifMatch:etag});
    const attempts=await Promise.allSettled([write(1),write(2)]);
    const winner=attempts.findIndex(r=>r.status==='fulfilled');
    assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1);
    assert.ok(attempts[1-winner].reason instanceof BlobPreconditionFailedError);
    assert.equal((await read(path)).body.sequence,winner+1);
  } finally { await del(probe.url,{abortSignal:AbortSignal.timeout(10000)}); }
  const ledger='enquiries/v1.json';
  if(!await read(ledger)){
    await put(ledger,JSON.stringify({version:1,salt:randomBytes(32).toString('hex'),recent:[],totals:{}}),{...opts,allowOverwrite:false});
  }
  const {body}=await read(ledger);
  assert.ok(body.version===1 && body.salt && Array.isArray(body.recent) && body.totals);
  console.log('Enquiry store verified: one concurrent writer, private receipts ready.');
}
