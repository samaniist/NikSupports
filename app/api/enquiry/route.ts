import nodemailer from 'nodemailer';

export const runtime = 'nodejs';
const sender = 'swallper@gmail.com';
const recipient = 'admin@niksupports.com';
const available = () => Boolean(process.env.NIK_GMAIL_APP_PASSWORD);
const reply = (message: string, status: number) => Response.json({message}, {status});
const attempts = new Map<string, {count: number; until: number}>();

export function GET() {
  return Response.json({available: available()}, {headers:{'Cache-Control':'no-store'}});
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin && !['https://www.niksupports.com','https://niksupports.com'].includes(origin)) return reply('Invalid origin.',403);
  if (!available()) return reply('Online delivery is not available yet. Please email us directly.',503);
  try {
    const raw = await request.text();
    if (raw.length > 8000) return reply('This enquiry is too long.',413);
    const data = JSON.parse(raw);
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
    const now=Date.now();
    for (const [key,value] of attempts) if (value.until<now) attempts.delete(key);
    const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const entry = attempts.get(ip) || {count:0,until:now+60_000};
    if (entry.count>=5 || attempts.size>=2000) return reply('Please wait before trying again.',429);
    entry.count++; attempts.set(ip,entry);
    const transport = nodemailer.createTransport({host:'smtp.gmail.com',port:465,secure:true,auth:{user:sender,pass:process.env.NIK_GMAIL_APP_PASSWORD},connectionTimeout:10000,socketTimeout:15000});
    const labels:Record<string,string>={self:'For myself',someone:'For someone I care about',professional:'As a professional'};
    await transport.sendMail({from:{name:'Nik Supports website',address:sender},to:recipient,bcc:feedback?undefined:sender,replyTo:method==='email'?contact:undefined,subject:feedback?'Website feedback — '+path:kind==='referral'?'New website referral':'New website enquiry',text:feedback?['Website feedback: '+path,'Name: '+(name||'Not provided'),'Safe contact method: '+method,'Contact: '+(contact||'Not provided'),'Contact instructions: '+(safeContact||'Not provided'),'Feedback: '+message].join('\n\n'):[`Name: ${name}`,`Type: ${kind==='referral'?labels[path]:'General enquiry'}`,`Preferred contact: ${method}`,`Contact: ${contact}`,`Support: ${service||'Not specified'}`,`Organisation: ${organisation||'Not specified'}`,`Message: ${message||'Not provided'}`,'Consent to contact: confirmed'].join('\n\n')});
    return Response.json({message:feedback?'Your feedback has been sent.':'Thank you. Your enquiry has been sent.'});
  } catch {
    return reply('We could not send your enquiry. Please try again or email admin@niksupports.com.',502);
  }
}
