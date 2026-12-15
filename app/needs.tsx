'use client';
import Icon from './ui-icon';
import { useEffect, useRef, useState } from 'react';
const scenes = ['building-together', 'painting', 'cooking-together'];
const needs = [
  {
    title: 'Finding the right support.',
    line: (
      <>
        Finding the
        <br />
        <em>right support.</em>
      </>
    ),
    body: 'You shouldn’t have to figure everything out alone. We can help you make sense of your options and connect with support that fits your life.',
    service: 'Support coordination',
    cta: 'Let’s talk about your options',
  },
  {
    title: 'Feeling understood.',
    line: (
      <>
        Feeling
        <br />
        <em>understood.</em>
      </>
    ),
    body: 'You deserve time to be heard, without judgement. We start by understanding what matters to you, what feels difficult, and what helps you feel safe.',
    service: 'Positive behaviour support',
    cta: 'Tell us what matters to you',
  },
  {
    title: 'Doing more on my own.',
    line: (
      <>
        Doing more
        <br />
        <em>on my own.</em>
      </>
    ),
    body: 'More say in your day. Support to build confidence with the things that matter to you — everyday routines, meaningful connections and your own goals.',
    service: 'Psychosocial recovery & capacity building',
    cta: 'Let’s explore your next step',
  },
];
export default function Needs({
  motion,
  onConnect,
  onChoose,
}: {
  motion: boolean;
  onConnect: () => void;
  onChoose: (id: number) => void;
}) {
  const [preview, setPreview] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const answer = useRef<HTMLHeadingElement>(null);
  const choices = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    if (selected !== null) {
      answer.current?.focus({ preventScroll: true });
      root.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [selected]);
  const reset = () => {
    const previous = selected;
    setSelected(null);
    requestAnimationFrame(() => {
      if (previous !== null) choices.current[previous]?.focus({ preventScroll: true });
    });
  };
  return (
    <section
      id="your-starting-point"
      ref={root}
      className={`needs-scene ${selected !== null ? 'needs-selected' : ''} ${motion ? '' : 'needs-no-motion'}`}
      aria-labelledby={selected === null ? 'needs-heading' : 'needs-answer-heading'}
      onPointerMove={(e) => {
        if (!motion || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--nx', `${(e.clientX - r.left - r.width / 2) * 0.012}px`);
        e.currentTarget.style.setProperty('--ny', `${(e.clientY - r.top - r.height / 2) * 0.012}px`);
      }}
      onPointerLeave={() => {
        root.current?.style.setProperty('--nx', '0px');
        root.current?.style.setProperty('--ny', '0px');
      }}
    >
      <div className="needs-top">
        <span>YOUR STARTING POINT</span>
      </div>
      <div className="needs-intro" hidden={selected !== null}>
        <h2 id="needs-heading">
          What would make life feel a little <em>easier?</em>
        </h2>
        <p className="needs-hint">Choose the one that sounds most like you.</p>
      </div>
      <div className="choice-spread" hidden={selected !== null}>
        <div className="choice-view" aria-hidden="true">
          {scenes.map((src, i) => (
            <img
              key={src}
              src={'/moments/' + src + '.webp'}
              loading="lazy"
              alt=""
              data-current={i === preview}
            />
          ))}
        </div>
        <div className="needs-options" hidden={selected !== null}>
          {needs.map((n, i) => (
            <button
              key={n.title}
              onPointerEnter={() => setPreview(i)}
              onFocus={() => setPreview(i)}
              ref={(el) => {
                choices.current[i] = el;
              }}
              className={`need-option need-option-${i}`}
              onClick={() => {
                setSelected(i);
                onChoose([1, 0, 2][i]);
              }}
            >
              <span className="need-number">0{i + 1}</span>
              <span>{n.title}</span>
              <img className="choice-thumb" alt="" loading="lazy" src={'/moments/' + scenes[i] + '.webp'} />
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      {selected !== null && (
        <div className={`needs-answer answer-${selected}`} key={selected}>
          <button className="needs-back" onClick={reset}>
            <span aria-hidden="true">
              <Icon kind="left" />
            </span>{' '}
            Explore another starting point
          </button>
          <div className="needs-answer-layout">
            <div>
              <img className="answer-photo" src={'/moments/' + scenes[selected] + '.webp'} alt="" />
              <h2 ref={answer} tabIndex={-1} id="needs-answer-heading">
                {needs[selected].line}
              </h2>
            </div>
            <div className="needs-detail">
              <p>{needs[selected].body}</p>
              <span className="needs-service">{needs[selected].service}</span>
              <button className="primary" onClick={onConnect}>
                {needs[selected].cta}
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="needs-bottom">
        <span>You don’t need to have the words yet.</span>
        <button onClick={onConnect}>
          Not sure? Start with a hello{' '}
          <span aria-hidden="true">
            <Icon kind="diagonal" />
          </span>
        </button>
      </div>
    </section>
  );
}
