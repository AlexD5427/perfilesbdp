'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * ProfileGallery — an integrated, scroll-reactive image showcase.
 *
 * Images are laid out in an editorial mosaic and animated with GSAP
 * ScrollTrigger: each tile rises, scales and parallaxes at its own depth as the
 * section enters the viewport. Pointer movement adds a subtle 3D tilt, hovering
 * zooms the image, and clicking any tile opens an accessible lightbox with
 * keyboard navigation. Everything degrades to a clean static grid under reduced
 * motion, and the raw (server-rendered) markup is always visible so the gallery
 * never depends on JavaScript to show content.
 *
 * The layout adapts to however many images are provided (1–10).
 */
export function ProfileGallery({ images }: { images: string[] }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (reduced || !rootRef.current || images.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');

      tiles.forEach((tile) => {
        const depth = parseFloat(tile.dataset.depth ?? '0.12');
        gsap.fromTo(
          tile,
          { y: 60, autoAlpha: 0, scale: 0.94 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: tile, start: 'top 92%' },
          },
        );
        gsap.to(tile.querySelector('[data-parallax]'), {
          yPercent: -depth * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: tile,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      // Recompute positions once images/layout settle.
      ScrollTrigger.refresh();
    }, rootRef);

    return () => ctx.revert();
  }, [reduced, images]);

  // Pointer tilt (skipped under reduced motion / touch).
  useEffect(() => {
    if (reduced || !rootRef.current) return;
    const root = rootRef.current;
    const onMove = (e: PointerEvent) => {
      const tiles = root.querySelectorAll<HTMLElement>('[data-tilt]');
      tiles.forEach((tile) => {
        const r = tile.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          tile.style.transform = '';
          return;
        }
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tile.style.transform = `perspective(900px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg)`;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, images]);

  const show = useCallback(
    (dir: number) =>
      setOpen((cur) => {
        if (cur === null) return cur;
        return (cur + dir + images.length) % images.length;
      }),
    [images.length],
  );

  // Lightbox keyboard controls + scroll lock.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') show(1);
      if (e.key === 'ArrowLeft') show(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, show]);

  if (images.length === 0) return null;

  return (
    <section
      ref={rootRef}
      aria-label="Galería de la convocatoria"
      className="container-wide py-14 sm:py-20"
    >
      <div className={cn('grid gap-4 sm:gap-5', gridClass(images.length))}>
        {images.map((src, i) => (
          <figure
            key={`${src}-${i}`}
            data-tile
            data-tilt
            data-depth={0.08 + (i % 3) * 0.05}
            className={cn(
              'group glass glass-edge card-lift relative overflow-hidden rounded-3xl',
              spanClass(images.length, i),
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Ampliar imagen ${i + 1}`}
              className="absolute inset-0 z-10 cursor-zoom-in"
            />
            <div
              data-parallax
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
            >
              <SmartImage
                src={src}
                alt={`Imagen ${i + 1} de la convocatoria`}
                priority={i === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-full w-full"
              />
            </div>
            {/* Gradient + hover controls */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-40"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
            >
              <Maximize2 className="h-4 w-4" />
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm"
            >
              {i + 1} / {images.length}
            </span>
          </figure>
        ))}
      </div>

      {/* Lightbox */}
      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Imagen ${open + 1} de ${images.length}`}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setOpen(null)}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Cerrar"
            className="glass glass-edge absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full text-ink"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => show(-1)}
                aria-label="Imagen anterior"
                className="glass glass-edge absolute left-4 z-10 grid h-12 w-12 place-items-center rounded-full text-ink sm:left-8"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => show(1)}
                aria-label="Imagen siguiente"
                className="glass glass-edge absolute right-4 z-10 grid h-12 w-12 place-items-center rounded-full text-ink sm:right-8"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            </>
          )}

          <figure className="relative z-[5] max-h-[85vh] w-auto max-w-5xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[open]}
              alt={`Imagen ${open + 1} de la convocatoria`}
              className="max-h-[85vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <figcaption className="mt-3 text-center text-sm text-white/70">
              {open + 1} / {images.length}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

/** Choose a grid template based on how many images we have. */
function gridClass(count: number): string {
  if (count === 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
  if (count === 3) return 'grid-cols-2 sm:grid-cols-4';
  return 'grid-cols-2 sm:grid-cols-4 auto-rows-[minmax(180px,1fr)]';
}

/**
 * Give some tiles extra span for an editorial rhythm. Heights are tuned so the
 * mosaic looks intentional for 1–10 images.
 */
function spanClass(count: number, index: number): string {
  if (count === 1) return 'col-span-1 aspect-[21/9]';
  if (count === 2) return 'aspect-[4/3]';
  if (count === 3) {
    return index === 0
      ? 'col-span-2 row-span-2 aspect-square sm:aspect-auto'
      : 'col-span-2 sm:col-span-2 aspect-[16/9]';
  }
  const feature = index % 5 === 0;
  return feature ? 'col-span-2 row-span-2' : 'col-span-2 sm:col-span-1 row-span-1';
}
