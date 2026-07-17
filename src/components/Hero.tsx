'use client';

import { motion } from 'framer-motion';
import { ArrowRight, ArrowDown, Sparkles } from 'lucide-react';
import { SplitText } from './motion/SplitText';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { esLinkValido } from '@/lib/parse';
import { cn } from '@/lib/cn';

/**
 * Full-height hero: an animated "Convocatoria abierta" eyebrow, the position
 * rendered as a large animated headline inside a glass chip, a short supporting
 * line, quick-jump chips to each requirement block, and the primary CTA.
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

  const jumps = [
    { href: '#formacion', label: 'Formación' },
    { href: '#experiencia', label: 'Experiencia' },
    { href: '#conocimientos', label: 'Conocimientos' },
  ];

  return (
    <section className="bg-grid relative flex min-h-[100svh] flex-col items-center justify-center px-4 pb-24 pt-28 text-center">
      {/* Eyebrow */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="chip mb-7 uppercase tracking-[0.35em]"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
        </span>
        {convocatoria || 'Convocatoria'} · Abierta
      </motion.p>

      {/* Position chip with big animated headline */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 90, damping: 16 }}
        className="glass glass-edge glass-sheen mx-auto max-w-5xl rounded-[2.5rem] px-6 py-10 sm:px-14 sm:py-14"
      >
        <span className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-ink-dim">
          <Sparkles className="h-3.5 w-3.5 text-cyan" aria-hidden />
          Perfil de cargo
        </span>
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

      {/* Supporting line */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="mx-auto mt-7 max-w-2xl text-base text-ink-soft sm:text-lg"
      >
        Conoce los requisitos de formación, experiencia y conocimientos de esta
        convocatoria del <span className="font-semibold text-ink">Banco de Desarrollo Productivo BDP S.A.M.</span>
      </motion.p>

      {/* CTA */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.6 }}
        className="mt-9 flex flex-wrap items-center justify-center gap-4"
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

      {/* Quick jump chips */}
      <motion.nav
        aria-label="Secciones de requisitos"
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
      >
        {jumps.map((j) => (
          <a
            key={j.href}
            href={j.href}
            className="chip transition-colors hover:border-cyan/50 hover:text-ink"
          >
            {j.label}
          </a>
        ))}
      </motion.nav>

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
