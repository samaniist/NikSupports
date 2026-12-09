'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '../ui-icon';
import ServiceArt from './service-art';
import { serviceGroups } from './service-data';

type Group = typeof serviceGroups[number];
export default function ServiceSection({group}: {group: Group}) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const articles = [...(root.current?.querySelectorAll<HTMLElement>('.support-service') ?? [])];
    if (!articles.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio);
      if (visible[0]) setActive(articles.indexOf(visible[0].target as HTMLElement));
    }, {rootMargin: '-25% 0px -45% 0px', threshold: 0});
    articles.forEach(article => observer.observe(article));
    return () => observer.disconnect();
  }, []);
  return <section className={'support-group support-group-' + group.tone} id={group.id} ref={root} aria-labelledby={group.id + '-title'}>
    <div className="support-group-identity">
      <div className="support-group-kicker"><span>Our support / {group.number}</span><span>{group.items.length} services</span></div>
      <h2 id={group.id + '-title'}>{group.title}</h2>
      <p>{group.description}</p>
      <div className="support-group-visual"><ServiceArt tone={group.tone}/><div className="support-group-caption">{group.motto}</div></div>
      <div className="support-group-progress" aria-hidden="true">{group.items.map((item,index)=><span key={item.id} className={active === index ? 'active' : ''}/>)}</div>
      <span className="support-group-count" aria-hidden="true">{String(active+1).padStart(2,'0')} / {String(group.items.length).padStart(2,'0')}</span>
    </div>
    <div className="support-group-list">
      {group.items.map((item,index)=><article className="support-service" id={item.id} key={item.id}>
        <span className="support-service-num">{group.number}.{String(index+1).padStart(2,'0')}</span>
        <div className="support-service-content"><h3>{item.title}</h3><p>{item.description}</p><a href={'/?support='+encodeURIComponent(item.id)+'#start-a-conversation'} className="support-service-cta" aria-label={'Ask about ' + item.title}>Ask about this support <Icon kind="diagonal"/></a></div>
      </article>)}
    </div>
  </section>;
}
