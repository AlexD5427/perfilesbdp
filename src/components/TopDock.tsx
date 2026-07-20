'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BdpLogo } from './BdpLogo';
import { usePanels } from './panels/PanelsProvider';
import { useIntro } from './intro/IntroProvider';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * Sticky top dock (Liquid Glass) with a discreet glint that orbits its border
 * at a gently varying pace. It is context-aware:
 *
 *  · On the Inicio panel it shows the logo + full bank name, centered.
 *  · From Formación onward the logo slides to the left, the full name morphs
 *    into "BDP S.A.M." and the current position ("cargo") slides in — so the
 *    title of the profile stays visible once it leaves the hero. The cargo text
 *    fits itself to the available width, whatever its length.
 */
export function TopDock({ puesto }: { puesto: string }) {
  const reduced = useReducedMotion();
  const { active } = usePanels();
  const { revealed } = useIntro();
  const dockRef = useRef<HTMLDivElement>(null);

  const deep = active >= 1;
  const cargo = puesto || 'Perfil de Cargo';

  // Randomise the orbiting glint's pace within a tasteful range so it never
  // feels mechanical. Re-rolled periodically.
  useEffect(() => {
    const el = dockRef.current;
    if (!el || reduced) return;
    const roll = () => el.style.setProperty('--orbit-dur', `${(7 + Math.random() * 6).toFixed(2)}s`);
    roll();
    const id = window.setInterval(roll, 5200);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <motion.header
      initial={reduced ? false : { y: -80, opacity: 0 }}
      animate={revealed || reduced ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.05 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4"
    >
      <motion.div
        ref={dockRef}
        layout={!reduced}
        transition={{ type: 'spring', stiffness: 210, damping: 26 }}
        style={{ '--orbit-strength': 0.7, '--orbit-pad': '1.3px' } as React.CSSProperties}
        className={cn(
          'glass glass-edge glass-sheen edge-orbit pointer-events-auto relative flex w-full max-w-3xl items-center gap-3 rounded-full px-4 py-2.5 sm:px-5',
          deep ? 'justify-start' : 'justify-center',
        )}
      >
        {/* Logo — always present; framer's layout animation slides it left. */}
        <motion.span
          layout={!reduced}
          transition={{ type: 'spring', stiffness: 210, damping: 26 }}
          className="grid shrink-0 place-items-center rounded-2xl bg-white/95 px-3 py-1.5 shadow-md"
        >
          <BdpLogo className="h-6 w-auto sm:h-7" />
        </motion.span>

        {/* Brand name — full name morphs to the short mark. */}
        <motion.div layout={!reduced} className="relative flex min-w-0 items-center">
          <AnimatePresence mode="wait" initial={false}>
            {deep ? (
              <motion.span
                key="short"
                initial={reduced ? false : { opacity: 0, y: 6, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={reduced ? undefined : { opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="whitespace-nowrap text-sm font-bold tracking-tight sm:text-base"
              >
                BDP S.A.M.
              </motion.span>
            ) : (
              <motion.span
                key="full"
                initial={reduced ? false : { opacity: 0, y: 6, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={reduced ? undefined : { opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="text-[0.82rem] font-bold leading-tight tracking-tight sm:text-base"
              >
                Banco de Desarrollo Productivo S.A.M.
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Cargo — slides in once we leave the hero, fitting the free space. */}
        <AnimatePresence>
          {deep && (
            <motion.div
              key="cargo"
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, x: 22, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={reduced ? undefined : { opacity: 0, x: 22, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <span aria-hidden className="h-5 w-px shrink-0 bg-border/30" />
              <span
                title={cargo}
                className="min-w-0 flex-1 truncate text-sm font-semibold text-cyan sm:text-[0.95rem]"
              >
                {cargo}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.header>
  );
}
