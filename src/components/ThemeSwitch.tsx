'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { runThemeChange } from '@/lib/theme-transition';
import { cn } from '@/lib/cn';

/**
 * Sun/Moon theme switch. It is a real toggle: the knob slides between a sun
 * (light) and a moon (dark), and the incoming icon is *drawn* stroke-by-stroke
 * each time you switch. Toggling triggers a smooth, ~0.7s live recolor of the
 * whole page (see runThemeChange) plus an ambient FX burst. Pinned bottom-right.
 */
const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

function SunIcon() {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <motion.circle
        cx={12}
        cy={12}
        r={4}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      />
      {RAYS.map((a, i) => {
        const x1 = 12 + Math.cos(a) * 7;
        const y1 = 12 + Math.sin(a) * 7;
        const x2 = 12 + Math.cos(a) * 9.4;
        const y2 = 12 + Math.sin(a) * 9.4;
        return (
          <motion.line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.32, delay: 0.12 + i * 0.035, ease: 'easeOut' }}
          />
        );
      })}
    </motion.svg>
  );
}

function MoonIcon() {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.path
        d="M20.5 14.2A8.2 8.2 0 1 1 10.4 3.6 A6.4 6.4 0 0 0 20.5 14.2Z"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </motion.svg>
  );
}

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted ? resolvedTheme === 'dark' : true;

  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    runThemeChange(next, setTheme, reduced);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={mounted ? !isDark : undefined}
      aria-label={mounted ? (isDark ? 'Activar tema claro' : 'Activar tema oscuro') : 'Cambiar tema'}
      className="glass glass-edge fixed bottom-5 right-5 z-[80] flex h-11 w-[4.6rem] items-center rounded-full px-1 shadow-lg transition-transform hover:scale-[1.04] focus-visible:scale-[1.04]"
    >
      {/* Track hints */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute left-2.5 grid h-5 w-5 place-items-center text-amber-400 transition-opacity duration-500',
          isDark ? 'opacity-30' : 'opacity-0',
        )}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
          <circle cx={12} cy={12} r={4} />
          {RAYS.map((a, i) => (
            <line
              key={i}
              x1={12 + Math.cos(a) * 7}
              y1={12 + Math.sin(a) * 7}
              x2={12 + Math.cos(a) * 9.4}
              y2={12 + Math.sin(a) * 9.4}
            />
          ))}
        </svg>
      </span>
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute right-2.5 grid h-5 w-5 place-items-center text-indigo-300 transition-opacity duration-500',
          isDark ? 'opacity-0' : 'opacity-30',
        )}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.2A8.2 8.2 0 1 1 10.4 3.6 A6.4 6.4 0 0 0 20.5 14.2Z" />
        </svg>
      </span>

      {/* Sliding knob with the active (drawn) icon */}
      <motion.span
        layout={!reduced}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className={cn(
          'relative z-10 grid h-9 w-9 place-items-center rounded-full shadow-md',
          isDark
            ? 'ml-auto bg-gradient-to-br from-[#12305a] to-[#0a1f3d] text-indigo-200'
            : 'mr-auto bg-gradient-to-br from-amber-200 to-amber-400 text-amber-700',
        )}
      >
        {mounted && (isDark ? <MoonIcon key="moon" /> : <SunIcon key="sun" />)}
      </motion.span>
    </button>
  );
}
