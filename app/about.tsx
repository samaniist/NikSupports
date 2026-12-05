'use client';
import Icon from './ui-icon';
import ScrollFilm from './scroll-film';
import {useEffect,useRef} from 'react';
const chapters=[{label:'A person. Not a checklist.',title:<>We start<br/>where <em>you are.</em></>,body:'What matters to you. What feels comfortable. What you want life to look like.'},{label:'Room to feel comfortable.',title:<>No pressure.<br/>Room to feel<br/><em>comfortable.</em></>,body:'We can start with something you enjoy. You choose the pace, and we make space for the connection to grow.'},{label:'A next step, together.',title:<>A first step.<br/>When you’re<br/><em>ready.</em></>,body:'Together, we explore what support could look like for you — with patience, clarity and respect.'}];
export default function About({motion,onConnect}:{motion:boolean;onConnect:()=>void}){
 const section=useRef<HTMLElement>(null);

 useEffect(() => {
   const el = section.current;
   if (!el) return;
   const chapters = el.querySelectorAll<HTMLElement>('.about-chapter');
   let frame = 0, lastProgress = -1, lastEntry = -1;
   const paint = () => {
     frame = 0;
     const rect = el.getBoundingClientRect();
     const h = el.firstElementChild?.clientHeight || innerHeight;
     const entry = motion ? Math.min(1, Math.max(0, 1 - rect.top / h)) : 1;
     const p = motion ? Math.min(1, Math.max(0, -rect.top / Math.max(1, el.offsetHeight - h))) : 0;
     if (p === lastProgress && entry === lastEntry) return;
     lastProgress = p; lastEntry = entry;
     el.style.setProperty('--entry', String(entry));
     el.style.setProperty('--entry-offset', (motion ? Math.min(h, Math.max(0, rect.top)) : 0) + 'px');
     el.style.setProperty('--about-progress', String(p));
     const active = p < .28 ? 0 : p < .7 ? 1 : 2;
     el.dataset.chapter = String(active);
     chapters.forEach((chapter, i) => {
       chapter.inert = i !== active || entry < .98;
       chapter.setAttribute('aria-hidden', String(chapter.inert));
     });
   };
   const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
   window.addEventListener('scroll', schedule, { passive: true });
   window.addEventListener('resize', schedule);
   paint();
   return () => {
     cancelAnimationFrame(frame);
     window.removeEventListener('scroll', schedule);
     window.removeEventListener('resize', schedule);
   };
 }, [motion]);
 return <section id="meet-nikoo" ref={section} className={`about-scene ${motion?'':'about-still'}`} data-chapter="0" aria-label="Your own way forward"><div className="about-stage"><div className="about-heading"><span>01 / YOUR OWN WAY FORWARD</span><span>NIK SUPPORTS</span></div><div className="portrait-world"><ScrollFilm scene={section} name="growth" motion={motion}/><div className="portrait-bottom"/></div><div className="about-copy">{chapters.map((c,i)=><article key={c.label} className="about-chapter" aria-hidden={i!==0} inert={i!==0}><div className="about-kicker"><span>0{i+1}</span>{c.label}</div><h2>{c.title}</h2><p>{c.body}</p>{i===2&&<button onClick={onConnect} className="primary">Tell me a little about you <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg></button>}</article>)}</div><div className="about-footer"><span>UNDERSTANDING BEFORE EXPECTATIONS.</span><div className="chapter-track" aria-hidden="true"><i/><i/><i/></div><button onClick={onConnect} className="about-hello">Let’s get to know each other <span aria-hidden="true"><Icon kind="diagonal"/></span></button></div></div></section>
}
