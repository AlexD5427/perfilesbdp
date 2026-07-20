'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BdpLogo } from '../BdpLogo';
import { HexLoader } from './HexLoader';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * IntroSplash — a short (≤1.5s) full-screen "premium entrance" in the Liquid
 * Glass line. On every load/reload it reveals, in order:
 *   · "CONVOCATORIAS" unfolding letter by letter at the top,
 *   · the BDP mark rising and sharpening in the centre,
 *   · a small hexagonal loader (brand #004282) breathing at the bottom.
 *
 * It then dissolves with a staggered fade-out (loader → word → mark → veil) and
 * hands off to the page exactly as it begins to leave, so the page's own
 * entrance feels like the natural continuation of the same motion.
 *
 * Timeline is capped so the whole thing never exceeds ~1.5s; easings start
 * quick and settle softly. Under reduced motion it steps aside immediately.
 */
const WORD = 'CONVOCATORIAS';

// Milliseconds.
const REVEAL_AT = 920; // page entrance starts; splash begins to leave
const UNMOUNT_AT = 1500; // splash fully gone

export function IntroSplash({ onReveal }: { onReveal: () => void }) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (reduced) {
      onReveal();
      const t = window.setTimeout(() => setMounted(false), 260);
      return () => window.clearTimeout(t);
    }
    const t1 = window.setTimeout(() => {
      setExiting(true);
      onReveal();
    }, REVEAL_AT);
    const t2 = window.setTimeout(() => setMounted(false), UNMOUNT_AT);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reduced, onReveal]);

  const letters = WORD.split('');

  return (
    <AnimatePresence>
      {mounted && (
        <motion.div
          key="intro"
          aria-hidden
          className="intro-veil"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          transition={{ duration: exiting ? 0.46 : 0.2, ease: [0.4, 0, 0.2, 1], delay: exiting ? 0.2 : 0 }}
        >
          {/* soft vertical stack, centred */}
          <div className="relative flex w-full max-w-[min(92vw,720px)] flex-col items-center gap-8 px-6">
            {/* CONVOCATORIAS */}
            <motion.div
              className="flex select-none flex-wrap justify-center"
              animate={{ opacity: exiting ? 0 : 1, y: exiting ? -10 : 0 }}
              transition={{ duration: exiting ? 0.32 : 0.4, ease: [0.4, 0, 0.2, 1], delay: exiting ? 0.08 : 0 }}
            >
              {letters.map((ch, i) => (
                <motion.span
                  key={i}
                  className="text-[clamp(0.9rem,3.4vw,1.5rem)] font-extrabold uppercase text-ink"
                  style={{
                    letterSpacing: '0.42em',
                    marginLeft: i === 0 ? '0.42em' : undefined,
                    textShadow: '0 0 22px rgb(var(--cyan) / 0.35)',
                  }}
                  initial={reduced ? false : { opacity: 0, y: '0.5em', filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: '0em', filter: 'blur(0px)' }}
                  transition={{ delay: 0.12 + i * 0.028, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.div>

            {/* BDP mark */}
            <motion.div
              className="grid place-items-center rounded-[2rem] bg-white/95 px-8 py-6 shadow-[0_24px_80px_rgb(var(--brand-hex)/0.35)] sm:px-12 sm:py-8"
              initial={reduced ? false : { opacity: 0, scale: 0.86, filter: 'blur(14px)' }}
              animate={
                exiting
                  ? { opacity: 0, scale: 1.06, filter: 'blur(8px)' }
                  : { opacity: 1, scale: 1, filter: 'blur(0px)' }
              }
              transition={
                exiting
                  ? { duration: 0.42, ease: [0.4, 0, 0.2, 1], delay: 0.16 }
                  : { duration: 0.62, ease: [0.16, 1, 0.3, 1], delay: 0.05 }
              }
            >
              <BdpLogo className="h-[clamp(2.6rem,10vw,4.6rem)] w-auto" />
            </motion.div>

            {/* Hexagonal loader */}
            <motion.div
              animate={{ opacity: exiting ? 0 : 1, scale: exiting ? 0.9 : 1 }}
              transition={
                exiting
                  ? { duration: 0.28, ease: [0.4, 0, 0.2, 1], delay: 0.02 }
                  : { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.18 }
              }
            >
              <HexLoader />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
