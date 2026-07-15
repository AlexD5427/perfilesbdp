'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { Reveal } from './motion/Reveal';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * PremiumCarousel — a coverflow-style, glass-framed image carousel that replaces
 * the old mosaic gallery.
 *
 * Highlights:
 *  - Depth: the active slide sits center-stage while neighbours peek at the
 *    sides, scaled and dimmed, for a premium "coverflow" feel.
 *  - Interaction: drag/swipe, prev/next controls, clickable dots and full
 *    keyboard support (←/→). Autoplay pauses on hover/focus/drag and can be
 *    toggled; it never autoplays under reduced motion.
 *  - Resilience: images come from the sheet (link_img_1..10) via `images`, load
 *    progressively through SmartImage and support any browser-decodable format.
 *  - A single image renders as a clean cinematic banner (no controls).
 */
export function PremiumCarousel({ images }: { images: string[] }) {
  // SSR-safe: this hook returns non-reduced during SSR + first client render,
  // then updates after mount, so it never causes a hydration mismatch.
  const reduced = useReducedMotion();

  const slides = useMemo(() => images.filter(Boolean), [images]);
  const count = slides.length;

  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [playing, setPlaying] = useState(!reduced);
  const [hovering, setHovering] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const paginate = useCallback(
    (dir: number) => {
      setState(([current]) => [(current + dir + count) % count, dir]);
    },
    [count],
  );

  const goTo = useCallback(
    (target: number) => {
      setState(([current]) => [target, target > current ? 1 : -1]);
    },
    [],
  );

  // Autoplay (paused on hover/focus/reduced-motion).
  useEffect(() => {
    if (!playing || reduced || count <= 1 || hovering) return;
    const id = window.setInterval(() => paginate(1), 4800);
    return () => window.clearInterval(id);
  }, [playing, reduced, count, hovering, paginate]);

  // Keyboard navigation when the stage has focus.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (count <= 1) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        paginate(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        paginate(1);
      }
    },
    [count, paginate],
  );

  if (count === 0) return null;

  // Single image → cinematic banner.
  if (count === 1) {
    return (
      <section aria-label="Galería de la convocatoria" className="container-wide py-14 sm:py-24">
        <Reveal className="glass glass-edge glass-sheen overflow-hidden rounded-3xl">
          <SmartImage
            src={slides[0]!}
            alt="Imagen de la convocatoria"
            priority
            sizes="100vw"
            className="aspect-[16/10] w-full sm:aspect-[21/9]"
          />
        </Reveal>
      </section>
    );
  }

  const slideVariants = {
    enter: (dir: number) => ({
      x: reduced ? 0 : dir > 0 ? '60%' : '-60%',
      opacity: 0,
      scale: 0.92,
    }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (dir: number) => ({
      x: reduced ? 0 : dir > 0 ? '-60%' : '60%',
      opacity: 0,
      scale: 0.92,
    }),
  };

  const prevIndex = (index - 1 + count) % count;
  const nextIndex = (index + 1) % count;

  return (
    <section
     
      aria-label="Galería de la convocatoria"
      aria-roledescription="carrusel"
      className="container-wide py-14 sm:py-24"
    >
      <Reveal>
        <div
          ref={stageRef}
          className="group relative"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocusCapture={() => setHovering(true)}
          onBlurCapture={() => setHovering(false)}
          onKeyDown={onKeyDown}
          role="group"
          tabIndex={0}
        >
          {/* Side peeks for depth (decorative, hidden on small screens). */}
          {!reduced && (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-8 -left-6 hidden w-1/4 overflow-hidden rounded-3xl opacity-40 blur-[1px] lg:block"
                style={{ transform: 'perspective(1200px) rotateY(18deg) scale(0.9)' }}
              >
                <SmartImage src={slides[prevIndex]!} alt="" className="h-full w-full" />
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-8 -right-6 hidden w-1/4 overflow-hidden rounded-3xl opacity-40 blur-[1px] lg:block"
                style={{ transform: 'perspective(1200px) rotateY(-18deg) scale(0.9)' }}
              >
                <SmartImage src={slides[nextIndex]!} alt="" className="h-full w-full" />
              </div>
            </>
          )}

          {/* Main stage */}
          <div className="glass glass-edge relative z-10 mx-auto aspect-[16/10] w-full overflow-hidden rounded-3xl sm:aspect-[21/9]">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: 'spring', stiffness: 260, damping: 30 },
                  opacity: { duration: 0.4 },
                  scale: { duration: 0.5 },
                }}
                drag={reduced ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.16}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70 || info.velocity.x < -400) paginate(1);
                  else if (info.offset.x > 70 || info.velocity.x > 400) paginate(-1);
                }}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
              >
                {/* Subtle Ken Burns zoom on the active image. */}
                <motion.div
                  className="h-full w-full"
                  initial={reduced ? undefined : { scale: 1.06 }}
                  animate={reduced ? undefined : { scale: 1 }}
                  transition={{ duration: 6, ease: 'easeOut' }}
                >
                  <SmartImage
                    src={slides[index]!}
                    alt={`Imagen ${index + 1} de ${count}`}
                    priority={index === 0}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="h-full w-full"
                  />
                </motion.div>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
                />
              </motion.div>
            </AnimatePresence>

            {/* Prev / Next controls */}
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Imagen anterior"
              className="glass glass-edge absolute left-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-ink opacity-0 transition-opacity duration-300 hover:scale-105 focus-visible:opacity-100 group-hover:opacity-100 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Imagen siguiente"
              className="glass glass-edge absolute right-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-ink opacity-0 transition-opacity duration-300 hover:scale-105 focus-visible:opacity-100 group-hover:opacity-100 sm:h-12 sm:w-12"
            >
              <ChevronRight className="h-6 w-6" aria-hidden />
            </button>

            {/* Counter + autoplay toggle */}
            <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
              <span className="glass glass-edge rounded-full px-3 py-1 text-xs font-semibold tabular-nums text-ink">
                {index + 1} / {count}
              </span>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pausar reproducción automática' : 'Reanudar reproducción automática'}
                  className="glass glass-edge grid h-8 w-8 place-items-center rounded-full text-ink"
                >
                  {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
                </button>
              )}
            </div>
          </div>

          {/* Dots */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir a la imagen ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  i === index ? 'w-7 bg-cyan' : 'w-2 bg-ink-dim/40 hover:bg-ink-dim/70',
                )}
              />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
