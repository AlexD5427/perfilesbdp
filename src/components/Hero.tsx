'use client';

import { motion } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { SplitText } from './motion/SplitText';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { esLinkValido } from '@/lib/parse';
import { cn } from '@/lib/cn';

/**
 * Full-height hero: a centered "CONVOCATORIA" eyebrow, the position rendered as
 * a large animated headline inside a glass chip, and the primary CTA. This is
 * the "screen" that showcases the role before the gallery below.
 */
export function Hero({
  convocatoria,
  puesto,
  link,
}: {
  convocatoria: string;
  puesto: string;
  link: string;
}) {
  const reduced = useReducedMotion();
  const hasLink = esLinkValido(link);

  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 pb-24 pt-28 text-center">
      {/* Eyebrow */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-6 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.4em] text-cyan sm:text-sm"
      >
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green shadow-[0_0_12px] shadow-green" />
        {convocatoria || 'Convocatoria'}
      </motion.p>

      {/* Position chip with big animated headline */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 90, damping: 16 }}
        className="glass glass-edge glass-sheen mx-auto max-w-5xl rounded-[2.5rem] px-6 py-10 sm:px-14 sm:py-16"
      >
        <h1
          className={cn(
            'text-gradient text-gradient-animated glow font-extrabold leading-[0.98]',
            'text-[clamp(2.5rem,9vw,7rem)]',
          )}
          style={{ perspective: 800 }}
        >
          <SplitText text={puesto || 'Perfil de Cargo'} delay={0.5} />
        </h1>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        {hasLink ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary group"
          >
            Postularme
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        ) : null}
        <a href="#requisitos" className="btn-ghost">
          Ver requisitos
          <ArrowDown className="h-4 w-4" aria-hidden />
        </a>
      </motion.div>

      {/* Scroll hint */}
      {!reduced && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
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
