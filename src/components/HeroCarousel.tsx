'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * HeroCarousel — an ambient, continuously drifting band of photos that lives
 * BEHIND the hero glass panel and text but IN FRONT of the WebGL background.
 *
 * Design notes:
 *  · Images arrive from an external server at arbitrary sizes / aspect ratios.
 *    Each sits in a fixed-height slot with `width:auto`, so every photo shows
 *    fully at a uniform height with no crops and no odd margins — the layout
 *    adapts intelligently to whatever it receives (1 to 10 images).
 *  · The band is duplicated once; a pure-CSS `-50%` translation loops seamlessly
 *    at a steady, elegant pace with zero per-frame JS cost.
 *  · A polished skeleton shimmer only appears if a photo is slow to load; fast
 *    (cached / local) photos simply fade in.
 */
export function HeroCarousel({ images }: { images: string[] }) {
  if (!images || images.length === 0) return null;

  // Duplicate so the track is at least a handful of tiles wide even with 1 photo.
  const repeats = images.length >= 6 ? 1 : Math.ceil(6 / images.length);
  const sequence = Array.from({ length: repeats }, () => images).flat();
  // Speed: keep a comfortable, consistent drift regardless of how many photos.
  const duration = Math.max(26, sequence.length * 7);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* The drifting band, vertically centred. */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
        <div className="mask-fade-x overflow-hidden">
          <div
            className="marquee-x flex h-[42vh] w-max items-center gap-4 sm:h-[54vh] sm:gap-6"
            style={{ animationDuration: `${duration}s` }}
          >
            {/* Two identical copies for a seamless -50% loop. */}
            {[0, 1].map((copy) =>
              sequence.map((src, i) => (
                <CarouselTile key={`${copy}-${i}-${src}`} src={src} index={i} />
              )),
            )}
          </div>
        </div>
      </div>

      {/* Scrim: keeps the band ambient and the foreground text readable. Eased
          back ~15% so the photos read more clearly than before while the glass
          panel + text-shadow still guarantee legibility. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 50%, rgb(var(--bg) / 0.34) 0%, rgb(var(--bg) / 0.5) 45%, rgb(var(--bg) / 0.74) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgb(var(--bg) / 0.5) 0%, rgb(var(--bg) / 0.14) 24%, rgb(var(--bg) / 0.4) 56%, rgb(var(--bg) / 0.84) 100%)',
        }}
      />
    </div>
  );
}

function CarouselTile({ src, index }: { src: string; index: number }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    // Reconcile with the real element state (handles cached images whose events
    // fired before React attached its handlers).
    if (img?.complete) {
      if (img.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
      return;
    }
    // Only reveal the elaborate loading treatment if the photo is actually slow.
    const timer = window.setTimeout(() => setSlow(true), 220);
    return () => window.clearTimeout(timer);
  }, [src]);

  return (
    <figure
      className={cn(
        'relative h-full shrink-0 overflow-hidden rounded-3xl border border-white/10',
        'shadow-[0_20px_60px_rgb(var(--glass-shadow)/0.4)]',
        // A sensible min-width keeps a graceful skeleton while width is unknown.
        !loaded && 'min-w-[52vw] sm:min-w-[26vw]',
      )}
    >
      {/* Skeleton — only shown while a slow photo is still loading. */}
      {!loaded && !failed && slow && (
        <div className="absolute inset-0 min-w-[52vw] bg-gradient-to-br from-blue/20 via-surface/30 to-cyan/15 sm:min-w-[26vw]">
          <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shimmer" />
        </div>
      )}

      {failed ? (
        <div className="grid h-full min-w-[40vw] place-items-center bg-gradient-to-br from-blue/20 to-green/10 sm:min-w-[20vw]" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt=""
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'block h-full w-auto object-cover transition-[opacity,transform,filter] duration-700 ease-out',
            loaded ? 'scale-100 opacity-100 blur-0' : 'scale-105 opacity-0 blur-md',
          )}
        />
      )}

      {/* Gentle inner vignette so bright photos don't fight the foreground. */}
      <span className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
    </figure>
  );
}
