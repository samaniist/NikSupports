'use client';
import { useEffect, useRef, useState } from 'react';
const items = [
  {
    id: 'positive-behaviour-support',
    name: 'Positive Behaviour Support',
    short: 'Understand',
    title: 'When words are hard to find',
    photo: 'emotion-activities',
    alt: 'Emotion cards and dice laid out for an activity',
    body: 'A picture card can help someone say “I need a break”. We look at what happens before difficult moments and practise ways to make needs understood.',
  },
  {
    id: 'support-coordination',
    name: 'Support Coordination',
    short: 'Connect',
    title: 'A plan for the week ahead',
    photo: 'creative-table',
    alt: 'Paints and blank canvases ready for a group activity',
    body: 'Want to join an art group? We can compare local options, check costs against your plan and make the first call together.',
  },
  {
    id: 'psychosocial-recovery-coaching',
    name: 'Psychosocial Recovery',
    short: 'Grow',
    title: 'Dinner, one step at a time',
    photo: 'pizza-in-oven',
    alt: 'Two homemade pizzas baking in an oven',
    body: 'Cooking for friends might start with choosing a recipe. We can work through shopping, preparation and inviting someone over at your pace.',
  },
];
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
export default function Services({
  motion,
  preferred,
  onConnect,
}: {
  motion: boolean;
  preferred: number | null;
  onConnect: (serviceId: string) => void;
}) {
  const [short, setShort] = useState(false);
  useEffect(() => {
    const query = matchMedia('(max-height: 610px), (max-width: 360px) and (max-height: 700px)');
    const update = () => setShort(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const animated = motion && !short;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const order = preferred === null ? [0, 1, 2] : [preferred, ...[0, 1, 2].filter((n) => n !== preferred)];
  const key = order.join(',');
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0,
      lastProgress = -1;
    const panels = Array.from(el.querySelectorAll<HTMLElement>('.service-panel'));
    let previousIndex = -1;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = animated ? Math.min(1, Math.max(0, -r.top / Math.max(1, el.offsetHeight - innerHeight))) : 0;
      if (p === lastProgress) return;
      lastProgress = p;
      const phase = p * 3;
      const idx = Math.min(2, Math.floor(phase));
      const local = phase - idx;
      const travel = idx === 2 ? 2 : idx + Math.max(0, Math.min(1, (local - 0.68) / 0.32));
      el.style.setProperty('--service-travel', String(travel));
      if (previousIndex !== idx) setActive(idx);
      panels.forEach((panel, i) => {
        panel.style.setProperty(
          '--beat',
          String(animated ? Math.min(1, Math.max(0, (phase - i) / 0.65)) : 1),
        );
        if (previousIndex === idx) return;
        panel.inert = animated && i !== idx;
        panel.setAttribute('aria-hidden', String(animated && i !== idx));
      });
      previousIndex = idx;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [animated, key]);
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    if (!animated) {
      el.querySelectorAll('.service-panel')[i]?.scrollIntoView({ behavior: 'instant', block: 'start' });
      return;
    }
    const top = el.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - innerHeight) * (i / 3 + 0.06), behavior: 'instant' });
  };
  return (
    <section
      id="support-in-practice"
      ref={root}
      className={`services-scene ${animated ? '' : 'services-static'}`}
      aria-label="Support in practice"
    >
      <div className="services-stage">
        <div className="services-top">
          <span>SUPPORT IN PRACTICE</span>
          <span>{preferred !== null ? 'A starting point chosen by you.' : 'Everyday examples'}</span>
        </div>
        <div className="services-track">
          {order.map((id, i) => {
            const s = items[id];
            return (
              <article
                className={`service-panel service-${s.short.toLowerCase()}`}
                key={id}
                aria-label={s.name}
              >
                <div className="practice-image">
                  <img loading="lazy" src={'/moments/' + s.photo + '.webp'} alt={s.alt} />
                </div>
                <div className="service-copy">
                  <p className="service-name">
                    <span>0{i + 1}</span>
                    {s.name}
                  </p>
                  <h2>{s.title}</h2>
                  <p className="service-body">{s.body}</p>
                  <button className="primary" onClick={() => onConnect(s.id)}>
                    Ask about this service <Arrow />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <nav className="services-nav" aria-label="Choose a support service">
          {order.map((id, i) => (
            <button key={id} onClick={() => go(i)} aria-current={active === i ? 'step' : undefined}>
              <span>0{i + 1}</span>
              {items[id].short}
              <i />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
