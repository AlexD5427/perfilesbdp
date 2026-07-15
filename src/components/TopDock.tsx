'use client';

import { motion } from 'framer-motion';
import { BdpLogo } from './BdpLogo';
import { ThemeToggle } from './ThemeToggle';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * Sticky top dock (Liquid Glass). The bank logo + name are centered; the theme
 * toggle sits on the right. The old "Perfil de Cargo · Convocatoria" tag was
 * removed per the redesign. Gains a gentle spring entrance and a soft hover
 * lift for a "liquid" feel.
 */
export function TopDock() {
  const reduced = useReducedMotion();

  return (
    <motion.header
      initial={reduced ? false : { y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.1 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4"
    >
      <div className="glass glass-edge glass-sheen pointer-events-auto relative flex w-full max-w-3xl items-center justify-center rounded-full px-5 py-2.5">
        {/* Centered brand */}
        <div className="flex items-center gap-3">
          <span className="grid place-items-center rounded-2xl bg-white/95 px-3 py-1.5 shadow-md">
            <BdpLogo className="h-6 w-auto sm:h-7" />
          </span>
          <span className="text-sm font-bold tracking-tight sm:text-base">
            Banco de Desarrollo Productivo
          </span>
        </div>

        {/* Theme toggle pinned right, doesn't affect centering */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}
