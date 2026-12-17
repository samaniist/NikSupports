'use client';
import {useEffect,useRef} from 'react';
import {guideQuestions} from './getting-started/guide-data';
const steps=[{title:'Say hello.',body:'Choose a way to connect that feels comfortable. You don’t need to explain everything in your first message.',aside:'A small beginning is enough.'},{title:'We listen.',body:'We talk about what matters to you, your preferences and whether our support feels like the right fit.',aside:'Understanding before expectations.'},{title:'Choose what’s next.',body:'Before you decide, we discuss the next step, how support could work and the costs involved. There is room for your questions.',aside:'Clarity. Choice. Your pace.'}];
const questions=guideQuestions;
export default function BeforeHello({motion,onConnect}:{motion:boolean;onConnect:()=>void}){
 const root=useRef<HTMLElement>(null);
 useEffect(() => {
   const path = root.current?.querySelector<HTMLElement>('.hello-path');
   if (!path) return;
   const steps = Array.from(path.querySelectorAll<HTMLElement>('.hello-step'));
   let frame = 0;
   let previous = -1;
   const draw = () => {
     frame = 0;
     const r = path.getBoundingClientRect();
     const progress = motion ? Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height)) : 1;
     const lit = steps.map(step => !motion || step.getBoundingClientRect().top < innerHeight * .72);
     if (progress !== previous) path.style.setProperty('--line-progress', String(progress));
     previous = progress;
     steps.forEach((step,i) => {
       if (step.dataset.lit !== String(lit[i])) step.dataset.lit = String(lit[i]);
     });
   };
   draw();
   if (!motion) return;
   const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
   const observer = new IntersectionObserver(([entry]) => {
     window.removeEventListener('scroll', queue);
     if (entry.isIntersecting) window.addEventListener('scroll', queue, {passive:true});
     queue();
   }, {rootMargin:'200px'});
   observer.observe(path);
   window.addEventListener('resize',queue);
   return () => {
     observer.disconnect();
     cancelAnimationFrame(frame);
     window.removeEventListener('scroll',queue);
     window.removeEventListener('resize',queue);
   };
 },[motion]);
 return <section id="before-hello" ref={root} className={`before-hello ${motion?'':'hello-static'}`} aria-labelledby="hello-title"><div className="hello-label"><span>06 / BEFORE YOUR FIRST HELLO</span><span>A LITTLE CLARITY.</span></div><div className="hello-intro"><p>Your first conversation</p><h2 id="hello-title">What happens after you reach out?</h2><p>You can ask about availability, costs or support for someone you care about.</p></div><div className="hello-path">{steps.map((s,i)=><article key={s.title} className={`hello-step hello-step-${i}`} data-lit={!motion}><div className="hello-step-number" aria-hidden="true">0{i+1}</div><span className="hello-node" aria-hidden="true"/><div className="hello-step-copy"><span className="hello-step-label">STEP 0{i+1}</span><h3>{s.title}</h3><p>{s.body}</p><span className="hello-aside">{s.aside}</span></div></article>)}</div><div className="hello-questions"><div className="hello-questions-title"><span>A FEW THINGS YOU MIGHT BE WONDERING</span><h2>Common questions</h2><button onClick={onConnect}>Ask your own question <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg></button></div><div className="hello-answers">{questions.map(({q,a})=><details key={q}><summary>{q}<span className="faq-mark" aria-hidden="true"/></summary><div className="hello-full-answer">{a.map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div></details>)}</div></div><div className="hello-end"><p>A conversation.<br/><em>Not a commitment.</em></p><button className="primary" onClick={onConnect}>Start with a hello <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg></button></div></section>
}
