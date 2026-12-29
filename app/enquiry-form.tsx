'use client';
import {useState,useEffect,useRef} from 'react';
import {readAttribution} from './attribution';
import {serviceGroups} from './our-services/service-data';
import Icon from './ui-icon';

const paths=[{id:'self',title:'For myself',desc:'I’m looking for support for my own life.'},{id:'someone',title:'For someone I care about',desc:'I’m a family member, friend or carer.'},{id:'professional',title:'As a professional',desc:'I’m connecting someone with the right support.'}];
export default function EnquiryForm({kind}:{kind:'contact'|'referral'}){
 const [path,setPath]=useState(''),[method,setMethod]=useState('email'),[service,setService]=useState(''),[available,setAvailable]=useState<boolean|null>(null),[status,setStatus]=useState(''),[sent,setSent]=useState(false),[sending,setSending]=useState(false);
 useEffect(()=>{const params=new URLSearchParams(window.location.search);const p=params.get('path');if(paths.some(x=>x.id===p))setPath(p!);const s=params.get('support');const item=serviceGroups.flatMap(g=>[...g.items]).find(x=>x.id===s);if(item)setService(item.title);fetch('/api/enquiry',{cache:'no-store'}).then(r=>r.json()).then(d=>setAvailable(d.available===true)).catch(()=>setAvailable(false));},[]);
 // The synchronous guard runs before React can disable the submit button.
 const busy = useRef(false);
 const retry = useRef<{body:string;id:string}|null>(null);
 async function submit(e:React.FormEvent<HTMLFormElement>) {
   e.preventDefault();
   if (busy.current || sent || available!==true) return;
   busy.current=true;
   setSending(true);
   setStatus('');
   try {
     const form = new FormData(e.currentTarget);
     const fields = {...Object.fromEntries(form),kind,path,method,service,
       consent:form.get('consent')==='on',permission:form.get('permission')==='on'};
     const body = JSON.stringify(fields);
     if (!retry.current || retry.current.body!==body) {
       retry.current={body,id:crypto.randomUUID()};
     }
     const response=await fetch('/api/enquiry',{
       method:'POST',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({...fields,submissionId:retry.current.id,attribution:readAttribution()}),
     });
     const result=await response.json();
     const done=response.ok && result.accepted===true;
     setStatus(result.message || 'We could not confirm delivery. Please contact us directly.');
     if (done) {
       retry.current=null;
       setSent(true);
     }
   } catch {
     setStatus('We couldn’t confirm delivery. You can try the same form again or contact us directly.');
   } finally {
     busy.current=false;
     setSending(false);
   }
 }
 return <div className="enquiry-panel">
 {kind==='referral'&&<fieldset className="enquiry-choices" disabled={sending}><legend>Who are you getting in touch for?</legend>{paths.map((item,i)=><label className={path===item.id?'selected':''} key={item.id}><input type="radio" name="path" checked={path===item.id} onChange={()=>{setPath(item.id);setSent(false);setStatus('')}}/><span className="enquiry-number">0{i+1}</span><span><strong>{item.title}</strong><small>{item.desc}</small></span><Icon kind="diagonal"/></label>)}</fieldset>}
 {(kind==='contact'||path)&& !sent && <form className="enquiry-fields" onSubmit={submit}>
 <h2>Let’s start with a hello.</h2><label>Your name<input name="name" autoComplete="name" maxLength={120} required/></label>
 <fieldset><legend>How would you prefer us to contact you?</legend><div className="enquiry-methods">{['email','phone'].map(m=><label key={m}><input type="radio" checked={method===m} onChange={()=>setMethod(m)} name="contactMethod"/>{m==='email'?'Email':'Phone'}</label>)}</div></fieldset>
 <label key={method}>{method==='email'?'Your email address':'Your phone number'}<input name="contact" type={method==='email'?'email':'tel'} autoComplete={method==='email'?'email':'tel'} maxLength={160} required/></label>
 {kind==='referral'&&<label>What support are you looking for? <span>(optional)</span><select value={service} onChange={e=>setService(e.target.value)}><option value="">I’m not sure yet</option>{serviceGroups.flatMap(g=>[...g.items]).map(s=><option key={s.id}>{s.title}</option>)}</select></label>}
 {kind==='referral'&&path==='professional'&&<label>Organisation <span>(optional)</span><input name="organisation" autoComplete="organization" maxLength={160}/></label>}
 <label>Anything else you’d like us to know? <span>(optional)</span><textarea name="message" rows={4} maxLength={1000}/></label>
 <p className="enquiry-note">Please don’t include diagnoses, medical records, NDIS numbers or another person’s identifying information. We can discuss those privately later. Your enquiry goes to Nik Supports and its website administrator. It can include your first page and a general traffic source. <a href="/privacy">Website privacy</a>.</p>
 <div className="enquiry-honey" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
 {kind==='referral'&&path!=='self'&&<label className="enquiry-check"><input type="checkbox" name="permission" required/>I have permission to make this enquiry on their behalf.</label>}
 <label className="enquiry-check"><input type="checkbox" name="consent" required/>I agree to be contacted about this enquiry.</label>
 {available===false&&<p className="enquiry-note" role="status">Online delivery is temporarily unavailable. For now, please email <a href="mailto:admin@niksupports.com">admin@niksupports.com</a> or call 0454 780 480.</p>}
 <button type="submit" className="primary" disabled={sending||available!==true}>{sending?'Sending…':kind==='referral'?'Send referral':'Send enquiry'}<Icon kind="diagonal"/></button>
 </form>}
 {status&&<p className="enquiry-status" role="status">{status}</p>}
 </div>;
}
