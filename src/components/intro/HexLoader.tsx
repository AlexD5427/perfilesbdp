'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * A small, elegant hexagonal spinner in the brand primary (#004282) with blue
 * gradient variations. A faint full hexagon acts as a track; a bright arc
 * sweeps around it while the whole mark breathes gently. Deliberately compact
 * and discreet. Under reduced motion it renders as a static ring.
 */
const HEX = 'M86.6 71 L50 92.2 L13.4 71 L13.4 29 L50 7.8 L86.6 29 Z';

export function HexLoader() {
  const reduced = useReducedMotion();
  const gid = useId().replace(/:/g, '');

  return (
    <div className="relative grid h-12 w-12 place-items-center">
      <motion.svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        animate={reduced ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ filter: 'drop-shadow(0 0 6px rgb(var(--brand-hex) / 0.45))' }}
      >
        <defs>
          <linearGradient id={`hg-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#002a55" />
            <stop offset="42%" stopColor="#004282" />
            <stop offset="74%" stopColor="#1f7fc4" />
            <stop offset="100%" stopColor="#6fd0f5" />
          </linearGradient>
        </defs>

        {/* Track */}
        <path
          d={HEX}
          fill="none"
          stroke="#004282"
          strokeOpacity={0.16}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Sweeping arc */}
        <motion.g
          style={{ transformOrigin: '50% 50%', transformBox: 'fill-box' }}
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: 1.15, repeat: Infinity, ease: 'linear' }}
        >
          <motion.path
            d={HEX}
            fill="none"
            stroke={`url(#hg-${gid})`}
            strokeWidth={6.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="0.34 0.66"
            animate={reduced ? undefined : { strokeDashoffset: [0, -0.18, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      </motion.svg>
    </div>
  );
}
