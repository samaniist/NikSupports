'use client';
import {useRef,useState} from 'react';
import {moments} from './moments-data';
import Icon from '../ui-icon';
const categories=['All moments','Create','Everyday skills','Connect'] as const;
type Category=typeof categories[number];
export default function MomentsGallery(){
  const [category,setCategory]=useState<Category>('All moments');
  const [active,setActive]=useState(0);
  const modal=useRef<HTMLDialogElement>(null);
  const shown=moments.filter(m=>category==='All moments'||m.category===category);
  const selected=shown[active]||shown[0];
  function open(index:number){setActive(index);modal.current?.showModal()}
  function go(direction:number){setActive(index=>(index+direction+shown.length)%shown.length)}
  return <section id="moments-gallery" className="moments-gallery" aria-labelledby="moments-gallery-title">
    <div className="moments-gallery-heading"><div><p className="moments-eyebrow">The everyday, remembered</p><h2 id="moments-gallery-title">Little things.<br/><em>Big meaning.</em></h2></div><p>Explore small moments from activities, creative projects and practising everyday skills.</p></div>
    <div className="moments-filter" aria-label="Filter moments">{categories.map(item=><button key={item} type="button" aria-pressed={category===item} onClick={()=>{setCategory(item);setActive(0)}}>{item}</button>)}<span aria-live="polite">{shown.length} moments</span></div>
    <div className="moments-grid">{shown.map((moment,index)=><figure className="moment-photo" key={moment.id}><button onClick={()=>open(index)} aria-label={'View photo: '+moment.title}><img src={'/moments/'+moment.id+'.webp'} alt={moment.alt} width={moment.width} height={moment.height} loading="lazy"/><span className="moment-expand"><Icon kind="diagonal"/></span></button><figcaption><span>{moment.category}</span><h3>{moment.title}</h3><p>{moment.description}</p></figcaption></figure>)}</div>
    <dialog className="moments-dialog" ref={modal} aria-label="Gallery photo" onClick={event=>{if(event.target===modal.current)modal.current.close()}} onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();go(-1)}if(event.key==='ArrowRight'){event.preventDefault();go(1)}}}><button className="moments-dialog-close" type="button" onClick={()=>modal.current?.close()} aria-label="Close photo"><Icon kind="close"/></button><div className="moments-dialog-image"><img src={'/moments/'+selected.id+'.webp'} alt={selected.alt} width={selected.width} height={selected.height}/></div><div className="moments-dialog-info"><button onClick={()=>go(-1)} aria-label="Previous photo"><Icon kind="left"/></button><div aria-live="polite"><h3>{selected.title}</h3><p>{selected.description} <span>{active+1}/{shown.length}</span></p></div><button onClick={()=>go(1)} aria-label="Next photo"><Icon kind="left"/></button></div></dialog>
  </section>
}
