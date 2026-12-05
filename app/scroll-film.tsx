'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

import MobileSequence from './mobile-sequence';

type Device = 'desktop' | 'mobile';
type Quality = '4k' | 'hd' | 'scrub' | 'sequence';

export default function ScrollFilm({ scene, motion, onChapter }: {
  scene: RefObject<HTMLElement | null>;
  motion: boolean;
  onChapter: (chapter: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [device, setDevice] = useState<Device | null>(null);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = matchMedia('(max-width: 760px)');
    let generation = 0;
    const update = async () => {
      const request = ++generation;
      const nextDevice = media.matches ? 'mobile' : 'desktop';
      setDevice(nextDevice);
      setReady(false);
      setFailed(false);
      setQuality(null);
      if (nextDevice === 'mobile') {
        setQuality('sequence');
        return;
      }
      let nextQuality: Quality = '4k';
      try {
        if (navigator.mediaCapabilities) {
          const info = await navigator.mediaCapabilities.decodingInfo({
            type: 'file',
            video: {
              contentType: 'video/mp4; codecs="avc1.640033"',
              width: 3840,
              height: 2160,
              bitrate: 16000000,
              framerate: 24
            }
          });
          if (!info.supported || !info.smooth) nextQuality = 'hd';
        }
      } catch {
        // The browser may not expose media capabilities. Try the original resolution.
      }
      if (request === generation) setQuality(nextQuality);
    };
    void update();
    media.addEventListener('change', update);
    return () => {
      generation++;
      media.removeEventListener('change', update);
    };
  }, []);

  const source = device && quality && quality !== 'sequence' ? `/continuous/journey-${device}-${quality}.mp4` : null;

  useEffect(() => {
    const el = scene.current;
    const v = video.current;
    if (!el || !motion || quality === 'sequence') return;
    let frame = 0;
    let target = 0;
    let lastProgress = -1;
    const progressBar = el.querySelector<HTMLElement>('.progress');
    const scrollLine = el.querySelector<HTMLElement>('.scroll-line');
    let seekStarted = 0;
    let slowSeeks = 0;
    let lastChapter = -1;
    let primed = false;
    let priming = false;
    let disposed = false;
    const updateChapter = (time: number) => {
      const chapter = time < (device === 'mobile' ? 4.4 : 5.4) ? 0 : time < 9.7 ? 1 : 2;
      if (chapter !== lastChapter) {
        lastChapter = chapter;
        onChapter(chapter);
      }
    };
    const seek = () => {
      if (!v || v.readyState < 1 || v.seeking || !Number.isFinite(v.duration)) return;
      if (Math.abs(v.currentTime - target) < 1 / 48) {
        if (v.readyState >= 2) updateChapter(v.currentTime);
        return;
      }
      seekStarted = performance.now();
      v.currentTime = target;
    };
    const draw = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const stageHeight = el.firstElementChild?.clientHeight || innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, el.offsetHeight - stageHeight)));
      if (progress !== lastProgress) {
        lastProgress = progress;
        // Limit style updates to the two progress indicators.
        progressBar?.style.setProperty('--progress', String(progress));
        scrollLine?.style.setProperty('--progress', String(progress));
      }
      const duration = Number.isFinite(v?.duration) ? v!.duration : 15;
      const lastFrame = Math.max(0, Math.ceil(duration * 24) - 1);
      target = Math.min(lastFrame, Math.round(progress * lastFrame)) / 24;
      if (!v || failed) updateChapter(target);
      seek();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const decoded = () => {
      if (!v) return;
      updateChapter(v.currentTime);
      if (seekStarted) {
        const buffered = Array.from({ length: v.buffered.length }, (_, i) =>
          v.buffered.start(i) <= target && v.buffered.end(i) >= target
        ).some(Boolean);
        if (quality === '4k' && buffered && performance.now() - seekStarted > 220) {
          slowSeeks++;
          if (slowSeeks >= 3) {
            setReady(false);
            setQuality('hd');
            return;
          }
        } else {
          slowSeeks = 0;
        }
        seekStarted = 0;
      }
      seek();
    };
    const prime = () => {
      if (!v || priming || primed || disposed) return;
      priming = true;
      v.muted = true;
      v.play().then(() => {
        v.pause();
        if (disposed) return;
        primed = true;
        priming = false;
        schedule();
      }).catch(() => { priming = false; });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    v?.addEventListener('loadedmetadata', schedule);
    v?.addEventListener('loadeddata', schedule);
    v?.addEventListener('seeked', decoded);
    document.addEventListener('touchstart', prime, { passive: true });
    document.addEventListener('pointerdown', prime, { passive: true });
    prime();
    draw();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      v?.pause();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      v?.removeEventListener('loadedmetadata', schedule);
      v?.removeEventListener('loadeddata', schedule);
      v?.removeEventListener('seeked', decoded);
      document.removeEventListener('touchstart', prime);
      document.removeEventListener('pointerdown', prime);
    };
  }, [scene, motion, source, device, quality, failed, onChapter]);

  const fallbackToVideo = useCallback(() => setQuality('scrub'), []);

  return <div className="scroll-film" aria-hidden="true">
    <picture>
      <source media="(max-width: 760px)" srcSet="/continuous/journey-mobile.jpg"/>
      <img src="/continuous/journey-desktop.jpg" alt="" />
    </picture>
    {motion && quality === 'sequence' && <MobileSequence scene={scene} onChapter={onChapter} onFailure={fallbackToVideo}/>}
    {motion && source && !failed && <video key={source} ref={video} muted playsInline preload="auto"
      src={source}
      onLoadedData={() => setReady(true)}
      onError={() => {
        setReady(false);
        if (quality === '4k' || quality === 'scrub') setQuality('hd');
        else setFailed(true);
      }}
      className={ready ? 'film-ready' : ''} />}
  </div>;
}
