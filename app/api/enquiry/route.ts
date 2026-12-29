import nodemailer from 'nodemailer';
import {sanitizeAttribution} from '../../attribution';
import {reserve,finish,ready} from './receipts';

export const runtime = 'nodejs';
const sender = 'swallper@gmail.com';
const recipient = 'admin@niksupports.com';
const available = () => Boolean(process.env.NIK_GMAIL_APP_PASSWORD) && process.env.VERCEL_ENV!=='preview';
const unavailable = 'Online delivery is temporarily unavailable. Please contact us directly.';
const uncertain = 'We could not confirm delivery. Please contact us directly before sending another copy.';
const accepted = (replayed=false) => Response.json({
  accepted:true,replayed,message:'Thank you. Your enquiry has been sent.',
});
const reply = (message: string, status: number) => Response.json({message}, {status});
const attempts = new Map<string, {count: number; until: number}>();

export async function GET(request: Request) {
  const feedback = new URL(request.url).searchParams.get('kind')==='feedback';
  const online = available() && (feedback || await ready());
  return Response.json({available:online,version:2}, {headers:{'Cache-Control':'no-store'}});
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin && !['https://www.niksupports.com','https://niksupports.com'].includes(origin)) return reply('Invalid origin.',403);
  if (!available()) return reply(unavailable,503);
  try {
    const raw = await request.text();
    if (raw.length > 8000) return reply('This enquiry is too long.',413);
    let data;
    try { data=JSON.parse(raw); } catch { return reply('Please check your details.',400); }
    if (!data || typeof data !== 'object') return reply('Please check your details.',400);
    const field = (key:string) => typeof data[key] === 'string' ? data[key].trim() : '';
    const kind = field('kind'), path = field('path'), name = field('name'), method = field('method'), contact = field('contact'), message = field('message'), service = field('service'), organisation = field('organisation');
    if (field('website')) return reply('Unable to send this enquiry.',400);
    const feedback = kind==='feedback';
    const safeContact = field('safeContact');
    if (feedback && (!['compliment','suggestion','complaint'].includes(path)||!message||message.length>1000||!['none','email','phone'].includes(method)||name.length>120||contact.length>160||safeContact.length>180||(method==='none'&&(name||contact||safeContact))||(method!=='none'&&!contact)||data.consent!==true)) return reply('Please complete the required fields.',400);
    if (!feedback && (!['contact','referral'].includes(kind) || (kind==='referral'&&!['self','someone','professional'].includes(path)) || !name || name.length>120 || !['email','phone'].includes(method) || !contact || contact.length>160 || message.length>1000 || service.length>180 || organisation.length>160 || data.consent!==true || (kind==='referral'&&path!=='self'&&data.permission!==true))) return reply('Please complete the required fields.',400);
    if (method==='email' && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact)) return reply('Please enter a valid email address.',400);
    if (method==='phone' && !/^[+\d() .-]{7,30}$/.test(contact)) return reply('Please enter a valid phone number.',400);
    const id=field('submissionId');
    if (data.submissionId!==undefined && !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))
      return reply('Please refresh and try again.',400);
    if (data.test===true || data.isTest===true || (method==='email' && /@(example\.(org|com|net)|[^@]+\.(invalid|test))$/i.test(contact)))
      return reply('Please use your own contact details.',400);
    const now=Date.now();
    for (const [key,value] of attempts) if (value.until<now) attempts.delete(key);
    const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const entry = attempts.get(ip) || {count:0,until:now+60_000};
    if (entry.count>=5 || attempts.size>=2000) return reply('Please wait before trying again.',429);
    entry.count++; attempts.set(ip,entry);
    const transport = nodemailer.createTransport({host:'smtp.gmail.com',port:465,secure:true,auth:{user:sender,pass:process.env.NIK_GMAIL_APP_PASSWORD},connectionTimeout:10000,socketTimeout:15000});
    const labels:Record<string,string>={self:'For myself',someone:'For someone I care about',professional:'As a professional'};
    const optOut=request.headers.get('dnt')==='1' || request.headers.get('sec-gpc')==='1';
    const visit=sanitizeAttribution(optOut ? null : data.attribution);
    const body=feedback
      ? ['Website feedback: '+path,'Name: '+(name||'Not provided'),'Safe contact method: '+method,
         'Contact: '+(contact||'Not provided'),'Contact instructions: '+(safeContact||'Not provided'),'Feedback: '+message]
      : ['Name: '+name,'Type: '+(kind==='referral'?labels[path]:'General enquiry'),
         'Preferred contact: '+method,'Contact: '+contact,'Support: '+(service||'Not specified'),
         'Organisation: '+(organisation||'Not specified'),'Message: '+(message||'Not provided'),
         'Consent to contact: confirmed','Visit source: '+visit.source,'First page: '+visit.landing];
    const mail={
      from:{name:'Nik Supports website',address:sender},to:recipient,bcc:feedback?undefined:sender,
      replyTo:method==='email'?contact:undefined,
      subject:feedback?'Website feedback — '+path:kind==='referral'?'New website referral':'New website enquiry',
      text:body.join('\n\n'),
    };
    if (feedback) {
      // The separate anonymous feedback channel never contributes to lead totals.
      const sent=await transport.sendMail(mail);
      if (!sent.accepted?.includes(recipient)) return reply(uncertain,502);
      return Response.json({message:'Your feedback has been sent.'});
    }

    // Attribution and retry keys must not change the duplicate fingerprint.
    const normalized=JSON.stringify([kind,kind==='referral'?path:'',name,method,contact,message,service,organisation]);
    const claim=await reserve(id,normalized);
    if (claim.result==='replay') return accepted(true);
    if (claim.result==='conflict') return reply('Please refresh before starting a different enquiry.',409);
    if (claim.result==='pending') return reply('Your enquiry is already being processed. Please wait a moment before checking again.',409);
    if (claim.result!=='send') return reply(uncertain,409);

    let state:'accepted'|'rejected'|'unknown';
    try {
      const sent=await transport.sendMail(mail);
      // Gmail can accept the administrator copy while rejecting the main recipient.
      state=sent.accepted?.includes(recipient)?'accepted':'rejected';
    } catch (error) {
      const {code,responseCode}=error as {code?:string;responseCode?:number};
      // An SMTP timeout after DATA may mean the server already accepted the message.
      state=(responseCode>=400 || ['EAUTH','EENVELOPE','EDNS','ECONNECTION'].includes(code))
        ?'rejected':'unknown';
    }
    const event={kind:kind as 'contact'|'referral',...visit};
    try {
      await finish(claim.owner,state,event);
    } catch {
      // Never try SMTP a second time when the delivery acknowledgement is lost.
      console.error('enquiry.receipt_unconfirmed',state);
      return reply(uncertain,503);
    }
    if (state==='unknown') return reply(uncertain,502);
    if (state==='rejected') return reply('Delivery failed. Please try again or email us directly.',502);
    console.info('enquiry.accepted',JSON.stringify(event));
    return accepted();
  } catch {
    return reply(unavailable,503);
  }
}
