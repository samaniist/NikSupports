'use client';

import { useEffect, useRef, type RefObject } from 'react';

type Manifest = { width: number; height: number; fps: number; packSize: number; lengths: number[][] };
type Decoded = { image: CanvasImageSource; release: () => void };
const directory = '/continuous/mobile-frames';

async function decodeFrame(blob: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      return { image: bitmap, release: () => bitmap.close() };
    } catch {
      // Older WebKit versions may only support decoding through an image element.
    }
  }
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Frame could not be decoded'));
      image.src = url;
    });
    return { image, release: () => { image.src = ''; } };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function MobileSequence({ scene, onChapter, onFailure }: {
  scene: RefObject<HTMLElement | null>;
  onChapter: (value: number) => void;
  onFailure: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = scene.current;
    const surface = canvas.current;
    const context = surface?.getContext('2d', { alpha: false });
    if (!el || !surface || !context) {
      onFailure();
      return;
    }

    const abort = new AbortController();
    const packs = new Map<number, ArrayBuffer>();
    const loadingPacks = new Map<number, AbortController>();
    const stopLoads = () => {
      loadingPacks.forEach(controller => controller.abort());
      loadingPacks.clear();
    };
    const retriedPacks = new Set<number>();
    const decoded = new Map<number, Decoded>();
    const decoding = new Set<number>();
    let manifest: Manifest | null = null;
    let offsets: number[][] = [];
    let count = 0;
    let desired = 0;
    let displayed = -1;
    let direction = 1;
    let chapter = -1;
    let frame = 0;
    let disposed = false;
    let active = true;
    let lastProgress = -1;
    const progressBar = el.querySelector<HTMLElement>('.progress');
    const scrollLine = el.querySelector<HTMLElement>('.scroll-line');

    function fail() {
      if (disposed) return;
      disposed = true;
      abort.abort();
      stopLoads();
      onFailure();
    }

    function schedule() {
      if (!disposed && !frame) frame = requestAnimationFrame(render);
    }

    function requestPacks() {
      if (!manifest || disposed || !active) return;
      const center = Math.floor(desired / manifest.packSize);
      // Keep the current position responsive even after a large scroll jump.
      const order = [center, center + direction, center + 2 * direction, center - direction];
      for (const [index, controller] of loadingPacks) {
        if (Math.abs(index - center) > 2) {
          controller.abort();
          loadingPacks.delete(index);
        }
      }
      for (const index of packs.keys()) {
        if (Math.abs(index - center) > 4) packs.delete(index);
      }
      for (const index of order) {
        if (index < 0 || index >= manifest.lengths.length) continue;
        if (packs.has(index) || loadingPacks.has(index)) continue;
        if (index !== center && (!packs.has(center) || loadingPacks.size >= 2)) break;
        const controller = new AbortController();
        loadingPacks.set(index, controller);
        const path = directory + '/pack-' + String(index).padStart(2, '0') + '.bin';
        fetch(path, { signal: controller.signal })
          .then(response => {
            if (!response.ok) throw new Error('Frame pack could not be loaded');
            return response.arrayBuffer();
          })
          .then(buffer => {
            if (disposed || controller.signal.aborted) return;
            retriedPacks.delete(index);
            packs.set(index, buffer);
          })
          .catch(() => {
            if (disposed || controller.signal.aborted) return;
            if (retriedPacks.has(index)) fail();
            else retriedPacks.add(index);
          })
          .finally(() => {
            if (loadingPacks.get(index) !== controller) return;
            loadingPacks.delete(index);
            if (!disposed) schedule();
          });
      }
    }

    function requestFrames() {
      if (!manifest || disposed || !active) return;
      const candidates = [desired];
      for (let distance = 1; distance <= 3; distance++) {
        candidates.push(desired + distance * direction, desired - distance * direction);
      }
      for (const index of candidates) {
        if (decoding.size >= 2) break;
        if (index < 0 || index >= count || decoded.has(index) || decoding.has(index)) continue;
        const packIndex = Math.floor(index / manifest.packSize);
        const local = index % manifest.packSize;
        const pack = packs.get(packIndex);
        if (!pack) continue;
        const start = offsets[packIndex][local];
        const length = manifest.lengths[packIndex][local];
        if (start + length > pack.byteLength) {
          fail();
          return;
        }
        decoding.add(index);
        const blob = new Blob([new Uint8Array(pack, start, length)], { type: 'image/webp' });
        decodeFrame(blob)
          .then(result => {
            if (disposed || !active || Math.abs(index - desired) > 12) {
              result.release();
              return;
            }
            decoded.set(index, result);
          })
          .catch(fail)
          .finally(() => {
            decoding.delete(index);
            if (!disposed) schedule();
          });
      }
    }

    function trimCache() {
      const keep = [...decoded.keys()].sort((a, b) => Math.abs(a - desired) - Math.abs(b - desired));
      // Eight decoded full-resolution frames use about 64 MB, rather than retaining the whole movie.
      for (const index of keep.slice(8)) {
        decoded.get(index)?.release();
        decoded.delete(index);
      }
    }

    function render() {
      frame = 0;
      if (disposed || !manifest) return;
      const rect = el!.getBoundingClientRect();
      const height = el!.firstElementChild?.clientHeight || innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, el!.offsetHeight - height)));
      active = rect.bottom > 0 && rect.top < innerHeight;
      if (!active) {
        stopLoads();
        for (const result of decoded.values()) result.release();
        decoded.clear();
        return;
      }
      if (progress !== lastProgress) {
        lastProgress = progress;
        progressBar?.style.setProperty('--progress', String(progress));
        scrollLine?.style.setProperty('--progress', String(progress));
      }
      const next = Math.round(progress * (count - 1));
      if (next !== desired) direction = next > desired ? 1 : -1;
      desired = next;

      // Keep the copy responsive while a distant frame is still in transit.
      const time = desired / manifest.fps;
      const nextChapter = time < 4.4 ? 0 : time < 9.7 ? 1 : 2;
      if (nextChapter !== chapter) {
        chapter = nextChapter;
        onChapter(chapter);
      }

      // Display an already decoded nearby frame while the requested frame is being decoded.
      let best = displayed;
      if (decoded.has(desired)) best = desired;
      else {
        for (const index of decoded.keys()) {
          if (Math.abs(index - desired) <= 4 &&
              (best < 0 || Math.abs(index - desired) < Math.abs(best - desired))) best = index;
        }
      }
      if (best !== displayed && decoded.has(best)) {
        context!.drawImage(decoded.get(best)!.image, 0, 0, surface!.width, surface!.height);
        displayed = best;
        surface!.classList.add('film-ready');

      }

      trimCache();
      requestPacks();
      requestFrames();
    }

    fetch(directory + '/manifest.json', { signal: abort.signal })
      .then(response => {
        if (!response.ok) throw new Error('Frame manifest could not be loaded');
        return response.json() as Promise<Manifest>;
      })
      .then(data => {
        if (disposed) return;
        manifest = data;
        count = data.lengths.reduce((total, lengths) => total + lengths.length, 0);
        offsets = data.lengths.map(lengths => {
          let offset = 0;
          return lengths.map(length => {
            const start = offset;
            offset += length;
            return start;
          });
        });
        surface.width = data.width;
        surface.height = data.height;
        schedule();
      })
      .catch(fail);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      disposed = true;
      abort.abort();
      stopLoads();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      for (const result of decoded.values()) result.release();
      decoded.clear();
      packs.clear();
      surface.width = 1;
      surface.height = 1;
    };
  }, [scene, onChapter, onFailure]);

  return <canvas ref={canvas} className="mobile-film-canvas" aria-hidden="true"/>;
}
