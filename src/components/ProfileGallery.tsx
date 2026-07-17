'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SmartImage } from './SmartImage';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * ProfileGallery — an integrated, scroll-reactive image showcase that replaces
 * the old carousel.
 *
 * Instead of a single sliding strip, images are laid out in an editorial mosaic
 * and animated with GSAP ScrollTrigger: each tile rises, scales and parallaxes
 * at its own depth as the section enters the viewport, so the gallery feels
 * woven into the page rather than bolted on. Pointer movement adds a subtle
 * 3D tilt. Everything degrades to a clean static grid under reduced motion.
 *
 * The layout adapts to however many images are provided (1–10): a single image
 * becomes a wide cinematic banner; a few images share a balanced mosaic.
 */
export function ProfileGallery({ images }: { images: string[] }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || !rootRef.current || images.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');

      tiles.forEach((tile) => {
        const depth = parseFloat(tile.dataset.depth ?? '0.12');
        // Entrance
        gsap.fromTo(
          tile,
          { y: 60, autoAlpha: 0, scale: 0.94 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: tile, start: 'top 90%' },
          },
        );
        // Parallax drift while scrolling through the section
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
        tile.style.transform = `perspective(900px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg)`;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, images]);

  if (images.length === 0) return null;

  return (
    <section
      ref={rootRef}
      aria-label="Galería de la convocatoria"
      className="container-wide py-16 sm:py-24"
    >
      <div className={cn('grid gap-4 sm:gap-5', gridClass(images.length))}>
        {images.map((src, i) => (
          <figure
            key={`${src}-${i}`}
            data-tile
            data-tilt
            data-depth={0.08 + (i % 3) * 0.05}
            className={cn(
              'group glass glass-edge relative overflow-hidden rounded-3xl transition-[transform] duration-300 ease-out',
              spanClass(images.length, i),
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div data-parallax className="h-full w-full">
              <SmartImage
                src={src}
                alt={`Imagen ${i + 1} de la convocatoria`}
                priority={i === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-full w-full"
              />
            </div>
            {/* Soft gradient + shine on hover */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-30"
            />
          </figure>
        ))}
      </div>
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
    // First image is a tall hero on the left, the other two stack on the right.
    return index === 0 ? 'col-span-2 row-span-2 aspect-square sm:aspect-auto' : 'col-span-2 sm:col-span-2 aspect-[16/9]';
  }
  // 4+: alternate feature tiles for variety.
  const feature = index % 5 === 0;
  return feature ? 'col-span-2 row-span-2' : 'col-span-2 sm:col-span-1 row-span-1';
}
