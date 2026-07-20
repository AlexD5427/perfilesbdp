'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PanelSection } from './PanelSection';
import { usePanels } from './PanelsProvider';
import { HeroCarousel } from '../HeroCarousel';
import { SplitText } from '../motion/SplitText';
import { useSpotlight } from '../motion/useSpotlight';
import { useIntro } from '../intro/IntroProvider';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * INICIO — the opening panel. The photo carousel drifts BEHIND the foreground
 * (fixed: the supporting line and CTA now sit above it via a z-10 wrapper), the
 * position ("cargo") is the hero headline inside a more translucent glass chip
 * with a discreet orbiting glint, and a single premium CTA advances on.
 *
 * The whole entrance waits for the intro splash to hand off (`revealed`), so it
 * reads as the continuation of the opening animation rather than a second one.
 */
export function InicioPanel({
  index,
  convocatoria,
  puesto,
  images,
}: {
  index: number;
  convocatoria: string;
  puesto: string;
  images: string[];
}) {
  const reduced = useReducedMotion();
  const { goTo } = usePanels();
  const { revealed } = useIntro();
  const spotlight = useSpotlight<HTMLDivElement>();

  const show = revealed || reduced;
  // Base delay so hero elements arrive just after the dock has settled.
  const d = (n: number) => 0.1 + n;

  return (
    <PanelSection index={index} id="inicio" contentClassName="items-center text-center">
      {/* Ambient photo carousel — behind text/panel, in front of the 3D field. */}
      <HeroCarousel images={images} />

      {/* Foreground: explicitly above the carousel so nothing hides behind it. */}
      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Position chip with big animated headline */}
        <motion.div
          {...spotlight}
          initial={reduced ? false : { opacity: 0, scale: 0.96, y: 22 }}
          animate={show ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 22 }}
          transition={{ delay: d(0.05), type: 'spring', stiffness: 90, damping: 16 }}
          style={{ '--orbit-strength': 0.55, '--orbit-dur': '11s' } as React.CSSProperties}
          className="glass glass-airy glass-edge glass-sheen glass-interactive edge-orbit mx-auto max-w-5xl rounded-[2.5rem] px-6 py-8 sm:px-14 sm:py-12"
        >
          <div className="relative z-10">
            <span className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-border/15 bg-surface/30 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.32em] text-ink-soft">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
              </span>
              {(convocatoria || 'Convocatoria')} · Abierta
            </span>
            <h1
              className={cn(
                'headline-cargo font-extrabold leading-[0.98]',
                'text-[clamp(2.3rem,min(8.5vw,12vh),6.5rem)]',
              )}
              style={{ perspective: 800 }}
            >
              <SplitText text={puesto || 'Perfil de Cargo'} delay={d(0.28)} play={show} />
            </h1>
          </div>
        </motion.div>

        {/* Supporting line */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ delay: d(0.5), duration: 0.6 }}
          className="text-legible mx-auto mt-7 max-w-2xl text-base text-ink sm:text-lg"
        >
          Conoce los requisitos de formación, experiencia y conocimientos de esta
          convocatoria del{' '}
          <span className="font-semibold text-ink">Banco de Desarrollo Productivo BDP S.A.M.</span>
        </motion.p>

        {/* Single premium CTA — advances to the requirements panels. */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: d(0.62), duration: 0.6 }}
          className="mt-9 flex items-center justify-center"
        >
          <button type="button" onClick={() => goTo(index + 1)} className="btn-primary group">
            Ver requisitos
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        </motion.div>
      </div>

      {/* Scroll hint */}
      {!reduced && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: show ? 1 : 0 }}
          transition={{ delay: d(1.0), duration: 1 }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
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
    </PanelSection>
  );
}
