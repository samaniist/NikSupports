import EnquiryForm from './enquiry-form';
import {siteLinks} from './site-navigation';
import Icon from './ui-icon';
export default function EnquiryPage({kind}:{kind:'contact'|'referral'}){
 const referral=kind==='referral';
 return <main id="main" className="enquiry-page">
 <div className="enquiry-intro"><p className="enquiry-kicker">{referral?'Make a referral':'Contact us'} / Nik Supports</p><h1>{referral?<>Every journey<br/>starts <em>somewhere.</em></>:<>A little hello.<br/><em>A real connection.</em></>}</h1><p>{referral?'You don’t need all the answers. Tell us who you’re reaching out for and we’ll talk through the next step, together.':'A question, a first conversation or a little more clarity. We’re here to listen, at your pace.'}</p></div>
 <div className="enquiry-body"><aside className="enquiry-aside"><div><h2>Prefer to talk directly?</h2><a href="tel:+61454780480">0454 780 480 <Icon kind="diagonal"/></a><a href="mailto:admin@niksupports.com">admin@niksupports.com <Icon kind="diagonal"/></a><p>Melbourne, Victoria<br/>In person and online · English & Farsi</p></div><div><h3>{referral?'Just have a question?':'Looking for support?'}</h3><a href={referral?siteLinks.contact:siteLinks.referral}>{referral?'General enquiries':'Make a referral'} <Icon kind="diagonal"/></a></div><div><h3>Feedback & complaints</h3><p>Your voice matters.</p><a href={siteLinks.feedback}>Ways to share feedback <Icon kind="diagonal"/></a></div></aside><EnquiryForm kind={kind}/></div>
 </main>;
}
