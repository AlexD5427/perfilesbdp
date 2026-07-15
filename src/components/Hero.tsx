'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { SplitText } from './motion/SplitText';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { scrollToId } from '@/lib/smooth-scroll';
import { cn } from '@/lib/cn';

/**
 * Full-height hero: a centered "CONVOCATORIA" eyebrow, the position rendered as
 * a large animated headline inside a glass chip, and a single premium CTA
 * ("Conoce el Perfil") that smoothly scrolls to the profile below.
 *
 * As the user scrolls away, the whole hero gently fades, lifts and blurs — an
 * elegant "exit" transition that pairs with the entrance animations.
 */
export function Hero({ convocatoria, puesto }: { convocatoria: string; puesto: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // Scroll-linked exit: parallax + fade + blur as the hero leaves the viewport.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const opacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const blur = useTransform(scrollYProgress, [0, 1], ['blur(0px)', 'blur(10px)']);

  const motionStyle = reduced ? undefined : { y, opacity, scale, filter: blur };

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 pb-24 pt-28 text-center sm:pt-32"
    >
      <motion.div style={motionStyle} className="flex w-full flex-col items-center">
        {/* Eyebrow */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-5 inline-flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-cyan sm:mb-6 sm:gap-3 sm:text-sm sm:tracking-[0.4em]"
        >
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green shadow-[0_0_12px] shadow-green" />
          {convocatoria || 'Convocatoria'}
        </motion.p>

        {/* Position chip with big animated headline */}
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 90, damping: 16 }}
          className="glass glass-edge glass-sheen mx-auto w-full max-w-5xl rounded-[1.75rem] px-5 py-8 sm:rounded-[2.5rem] sm:px-14 sm:py-16"
        >
          <h1
            className={cn(
              'text-gradient text-gradient-animated glow font-extrabold leading-[0.98]',
              'text-[clamp(2.1rem,9vw,7rem)]',
            )}
            style={{ perspective: 800 }}
          >
            <SplitText text={puesto || 'Perfil de Cargo'} delay={0.5} />
          </h1>
        </motion.div>

        {/* Single premium CTA */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6 }}
          className="mt-9 sm:mt-10"
        >
          <button type="button" onClick={() => scrollToId('perfil')} className="btn-primary group">
            Conoce el Perfil
            <ArrowDown
              className="h-5 w-5 transition-transform group-hover:translate-y-1"
              aria-hidden
            />
          </button>
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      {!reduced && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          style={{ opacity }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 sm:bottom-8"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-10 w-6 items-start justify-center rounded-full border-2 border-ink-dim/50 p-1.5"
          >
            <span className="h-2 w-1 rounded-full bg-ink-dim" />
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
