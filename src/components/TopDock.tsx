'use client';

import { motion } from 'framer-motion';
import { BdpLogo } from './BdpLogo';
import { ThemeToggle } from './ThemeToggle';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * Sticky top dock (Liquid Glass). The bank logo + name are centered; the theme
 * toggle sits on the right, balanced by an equal-width spacer on the left so the
 * brand stays visually centered at every width (no overlap on mobile). The old
 * "Perfil de Cargo · Convocatoria" tag was removed per the redesign.
 */
export function TopDock() {
  const reduced = useReducedMotion();

  return (
    <motion.header
      initial={reduced ? false : { y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.1 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2.5 pt-2.5 sm:px-3 sm:pt-4"
    >
      <div className="glass glass-edge glass-sheen pointer-events-auto flex w-full max-w-3xl items-center gap-2 rounded-full px-3 py-2 sm:px-5 sm:py-2.5">
        {/* Left spacer balances the toggle so the brand is centered. */}
        <span aria-hidden className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />

        {/* Centered brand */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:gap-3">
          <span className="grid shrink-0 place-items-center rounded-xl bg-white/95 px-2 py-1 shadow-md sm:rounded-2xl sm:px-3 sm:py-1.5">
            <BdpLogo className="h-5 w-auto sm:h-7" />
          </span>
          <span className="text-center text-[0.78rem] font-bold leading-tight tracking-tight sm:text-base">
            Banco de Desarrollo Productivo
          </span>
        </div>

        {/* Theme toggle */}
        <div className="shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}
