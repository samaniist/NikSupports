'use client';
import {useEffect,useState} from 'react';
import Icon from './ui-icon';
export default function Contact({motion}:{motion:boolean}){
 const [support,setSupport]=useState('');
 useEffect(()=>{setSupport(new URLSearchParams(window.location.search).get('support')||'')},[]);
 const href=(path:string)=>'/make-a-referral?'+new URLSearchParams({path,...(support?{support}:{})}).toString();
 return <section id="start-a-conversation" className={`contact-finale ${motion?'':'contact-still'}`} aria-labelledby="contact-title"><div className="contact-eyebrow"><span>07 / YOUR NEXT CHAPTER</span><span>WHEN YOU’RE READY.</span></div><div className="contact-composition"><div className="contact-invitation"><p>There’s no perfect place to start.</p><h2 id="contact-title">A little <em>hello.</em><br/>A possible<br/>new beginning.</h2><p>For you, someone close to you,<br/>or someone you support.</p></div><div className="contact-entry"><div className="contact-paths"><p>Who are you getting in touch for?</p>{[['self','For myself'],['someone','For someone I care about'],['professional','As a professional']].map(([id,label])=><a className="home-referral-choice" href={href(id)} key={id}><span>{label}</span><Icon kind="diagonal"/></a>)}<a className="contact-small" href="/contact">Just have a question? Contact us.</a></div></div></div><div className="contact-direct"><span>Prefer a direct hello?</span><a href="mailto:admin@niksupports.com">admin@niksupports.com</a><a href="tel:+61454780480">0454 780 480</a></div></section>
}
