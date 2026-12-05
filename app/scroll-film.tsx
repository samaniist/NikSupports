'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import useVideoPrime from './use-video-prime';

export default function ScrollFilm({ scene, name, motion }: {
  scene: RefObject<HTMLElement | null>;
  name: 'welcome' | 'connection' | 'growth';
  motion: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const source = mobile === null ? null : '/cinema/' + name + '-' + (mobile ? 'mobile' : 'desktop');

  useEffect(() => {
    const media = matchMedia('(max-width: 760px)');
    const update = () => { setReady(false); setMobile(media.matches); };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: '100% 0px'
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [scene]);

  useVideoPrime(video, motion && near && source !== null);

  useEffect(() => {
    const el = scene.current;
    const v = video.current;
    if (!el || !v || !motion || !near || !source) return;
    let frame = 0;
    let target = 0;
    const seek = () => {
      if (v.readyState < 1 || v.seeking || !Number.isFinite(v.duration)) return;
      if (Math.abs(v.currentTime - target) > 0.018) v.currentTime = target;
    };
    const draw = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const stageHeight = el.firstElementChild?.clientHeight || innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, el.offsetHeight - stageHeight)));
      target = progress * Math.max(0, (v.duration || 0) - 1 / 24);
      seek();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    v.addEventListener('loadedmetadata', schedule);
    v.addEventListener('loadeddata', schedule);
    v.addEventListener('seeked', seek);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      v.removeEventListener('loadedmetadata', schedule);
      v.removeEventListener('loadeddata', schedule);
      v.removeEventListener('seeked', seek);
    };
  }, [scene, motion, near, source]);

  const active = motion && near && source !== null;
  return <div className="scroll-film" aria-hidden="true">
    <picture>
      <source media="(max-width: 760px)" srcSet={'/cinema/' + name + '-mobile.jpg'} />
      <img src={'/cinema/' + name + '-desktop.jpg'} alt="" />
    </picture>
    {active && <video key={source} ref={video} muted playsInline preload="auto"
      src={source + '.mp4'} poster={source + '.jpg'}
      onLoadedData={() => setReady(true)} onError={() => setReady(false)}
      className={ready ? 'film-ready' : ''} />}
  </div>;
}
