'use client';
import Icon from './ui-icon';
import ScrollFilm from './scroll-film';
import {useEffect,useRef,useState} from 'react';
import Needs from './needs';
import Services from './services';
import BeforeHello from './before-hello';
import Contact from './contact';
const Arrow=()=> <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg>;
export default function Hero(){
 const scene=useRef<HTMLElement>(null), dialog=useRef<HTMLDialogElement>(null);
 const [preferred,setPreferred]=useState<number|null>(null);
 const [motion,setMotion]=useState(true);
 const [chapter,setChapter]=useState(0);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setMotion(!media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
 const open=()=>document.getElementById("start-a-conversation")?.scrollIntoView({behavior:motion?"smooth":"instant",block:"start"});
 return <><a className="skip" href="#main">Skip to content</a><header><a className="brand" href="/" aria-label="Nik Supports home"><img className="brand-logo" src="/nik-supports-sage-logo.png" alt="Nik Supports" width={1254} height={1254}/></a><div className="header-note">A little understanding.<br/>A different kind of support.</div><a className="home-team-link" href="/meet-our-team" aria-label="Meet Our Team">Our team</a><button className="contact-link" onClick={open}>Let’s connect <span><Arrow/></span></button></header>
 <main id="main">
 <section ref={scene} className={`journey continuous-journey ${motion?'':'still'}`} data-chapter={chapter} aria-label="A space to begin at your own pace">
   <div className="stage">
     <div className="film"><ScrollFilm scene={scene} motion={motion} onChapter={setChapter}/><div className="film-wash"/></div>
     <div className="topline"><span className="little-star"><Icon kind="spark"/></span> SUPPORT THAT STARTS WITH YOU <span className="location">MELBOURNE & ONLINE</span></div>
     <div className="cinema-copy">
       <article className="cinema-panel" inert={motion && chapter!==0} aria-hidden={motion && chapter!==0}>
         <h1>You don’t have<br/>to know where<br/>to <em>start.</em></h1>
         <p>We’ll take the time to understand you.<br/>No pressure. At your pace.</p>
         <button className="primary" onClick={open}>Let’s find your next step <Arrow/></button>
         <span className="under-button">For you, your family, or someone you support.</span>
       </article>
       <article className="cinema-panel" inert={motion && chapter!==1} aria-hidden={motion && chapter!==1}>
         <span className="eyebrow">A LITTLE SPACE. A LITTLE TIME.</span>
         <h2>Good support<br/>begins with<br/><em>feeling understood.</em></h2>
         <p>What matters to you. What feels comfortable. We make space for connection to grow.</p>
         <button className="primary" onClick={open}>Start with a hello <Arrow/></button>
       </article>
       <article className="cinema-panel" inert={motion && chapter!==2} aria-hidden={motion && chapter!==2}>
         <span className="eyebrow">YOUR OWN WAY FORWARD</span>
         <h2>A first step.<br/>When you’re<br/><em>ready.</em></h2>
         <p>Together, we explore what support could look like for you — with patience, clarity and respect.</p>
         <button className="primary" onClick={open}>Tell me a little about you <Arrow/></button>
       </article>
     </div>
     <div className="bottom cinema-bottom">
       <div className="scroll-cue"><span className="scroll-line"/><span>Take a moment.<br/><b>Scroll at your pace.</b></span></div>
       <div className="cinema-chapters" aria-hidden="true"><i/><i/><i/></div>
       <button className="motion-toggle" aria-pressed={!motion} onClick={()=>setMotion(!motion)}>{motion?'Reduce motion':'Enable motion'}</button>
     </div>
     <div className="progress"/>
   </div>
   <span id="meet-nikoo" className="cinema-anchor" aria-hidden="true"/>
 </section>
 <Needs motion={motion} onConnect={open} onChoose={setPreferred}/><Services motion={motion} preferred={preferred} onConnect={open}/><BeforeHello motion={motion} onConnect={open}/><Contact motion={motion}/></main>
 <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><button className="close" aria-label="Close contact options" onClick={()=>dialog.current?.close()}><Icon kind="close"/></button><span className="eyebrow">YOUR FIRST STEP</span><h2>Start with<br/><em>a hello.</em></h2><p>You don’t need to have everything figured out. Contact Nik Supports in the way that feels comfortable.</p><a className="primary" href="mailto:admin@niksupports.com">Send an email <Arrow/></a><a className="phone" href="tel:+61454780480">Or call 0454 780 480</a></dialog></>;
}
