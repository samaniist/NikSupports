'use client';
import Icon from './ui-icon';
import ScrollFilm from './scroll-film';
import { useEffect, useRef, useState } from 'react';
import Needs from './needs';
import Services from './services';
import BeforeHello from './before-hello';
import Contact from './contact';
import { serviceGroups } from './our-services/service-data';
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
export default function Hero() {
  const scene = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [preferred, setPreferred] = useState<number | null>(null);
  const [requestedService, setRequestedService] = useState('');
  const [motion, setMotion] = useState(true);
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    // Service-page links can select any published service. Never forward arbitrary query values.
    const id = new URLSearchParams(window.location.search).get('support');
    if (id && serviceGroups.some(group => group.items.some(item => item.id === id))) {
      setRequestedService(id);
    }
  }, []);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotion(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const showContact = (serviceId: string) => {
    setRequestedService(serviceId);
    document
      .getElementById('start-a-conversation')
      ?.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
  };
  const open = () => showContact('');
  return (
    <>
      <main id="main">
        <section
          ref={scene}
          className={`journey continuous-journey ${motion ? '' : 'still'}`}
          data-chapter={chapter}
          aria-label="A space to begin at your own pace"
        >
          <div className="stage">
            <div className="film">
              <ScrollFilm scene={scene} motion={motion} onChapter={setChapter} />
              <div className="film-wash" />
            </div>
            <div className="topline">
              <span className="little-star">
                <Icon kind="spark" />
              </span>{' '}
              Disability &amp; NDIS support{' '}
            </div>
            <div className="cinema-copy">
              <article
                className="cinema-panel"
                inert={motion && chapter !== 0}
                aria-hidden={motion && chapter !== 0}
              >
                <h1>
                  You don’t have
                  <br />
                  to know where
                  <br />
                  to <em>start.</em>
                </h1>
                <p>We work with you and your family in Melbourne and online.</p>
                <button className="primary" onClick={open}>
                  Ask about support <Arrow />
                </button>
              </article>
              <article
                className="cinema-panel"
                inert={motion && chapter !== 1}
                aria-hidden={motion && chapter !== 1}
              >
                <span className="eyebrow">GETTING TO KNOW YOU</span>
                <h2>
                  We can start with
                  <br />
                  <em>what you love.</em>
                </h2>
                <p>If talking feels hard, we can paint, take a walk or sit together. You choose.</p>
                <a className="primary" href="/meet-our-team">
                  Meet the team <Arrow />
                </a>
              </article>
              <article
                className="cinema-panel"
                inert={motion && chapter !== 2}
                aria-hidden={motion && chapter !== 2}
              >
                <span className="eyebrow">YOUR OPTIONS</span>
                <h2>
                  What would you
                  <br />
                  like to change?
                </h2>
                <p>Find a provider, understand behaviour or build confidence with everyday tasks.</p>
                <a className="primary" href="#your-starting-point">
                  Explore my options <Arrow />
                </a>
              </article>
            </div>
            <div className="bottom cinema-bottom">
              <div className="scroll-cue">
                <span className="scroll-line" />
                <span>Scroll to explore</span>
              </div>
              <div className="cinema-chapters" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <button className="motion-toggle" aria-pressed={!motion} onClick={() => setMotion(!motion)}>
                {motion ? 'Reduce motion' : 'Enable motion'}
              </button>
            </div>
            <div className="progress" />
          </div>
          <span id="meet-nikoo" className="cinema-anchor" aria-hidden="true" />
        </section>
        <Needs motion={motion} onConnect={open} onChoose={setPreferred} />
        <Services motion={motion} preferred={preferred} onConnect={showContact} />
        <section className="practice-proof" aria-labelledby="training-title">
          <div>
            <p>Nikoo Jalilvand Fard · Founder</p>
            <h2 id="training-title">
              Training behind
              <br />
              the care.
            </h2>
            <a href="/meet-our-team#nikoo">
              Meet Nikoo and the team <Arrow />
            </a>
          </div>
          <dl>
            <div>
              <dt>Disability support</dt>
              <dd>Certificate III in Individual Support (Disability)</dd>
            </div>
            <div>
              <dt>Mental health</dt>
              <dd>Mental Health Co-existing Needs Skill Set (CHCSS00102) and Mental Health First Aid</dd>
            </div>
            <div>
              <dt>Behaviour support</dt>
              <dd>Training in positive behaviour support planning, restrictive practices and safeguarding</dd>
            </div>
          </dl>
        </section>
        <BeforeHello motion={motion} onConnect={open} />
        <Contact motion={motion} requestedService={requestedService} />
      </main>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button className="close" aria-label="Close contact options" onClick={() => dialog.current?.close()}>
          <Icon kind="close" />
        </button>
        <span className="eyebrow">YOUR FIRST STEP</span>
        <h2>
          Start with
          <br />
          <em>a hello.</em>
        </h2>
        <p>
          You don’t need to have everything figured out. Contact Nik Supports in the way that feels
          comfortable.
        </p>
        <a className="primary" href="mailto:admin@niksupports.com">
          Send an email <Arrow />
        </a>
        <a className="phone" href="tel:+61454780480">
          Or call 0454 780 480
        </a>
      </dialog>
    </>
  );
}
