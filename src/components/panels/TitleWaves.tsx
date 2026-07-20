'use client';

import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * PlayStation-XMB-inspired ribbon waves that sit *behind* a panel title to mark
 * the current area. They fade in elegantly when the panel becomes active and
 * drift sideways at layered speeds. Each layer is a soft, blurred glow ribbon
 * with a crisper gradient line on top, so it reads as a luminous ribbon rather
 * than a plain stroke. Colours come from theme tokens (luminous blues in dark,
 * soft light-blues/whites in light) and everything is kept low-opacity so it
 * never competes with the title/subtitle text.
 */
const W = 1600; // viewBox width holding two periods for a seamless -50% loop
const H = 240;

function sinePath(amplitude: number, periods: number, phase: number, mid: number) {
  const steps = 72;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * W;
    const y = mid + Math.sin((i / steps) * Math.PI * 2 * periods + phase) * amplitude;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d.trim();
}

interface Layer {
  d: string;
  glow: number;
  line: number;
  opacity: number;
  dur: number;
  color: string;
}

export function TitleWaves({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const gid = useId().replace(/:/g, '');

  const layers = useMemo<Layer[]>(
    () => [
      { d: sinePath(34, 2, 0.0, 120), glow: 12, line: 2.4, opacity: 0.55, dur: 15, color: '--wave-1' },
      { d: sinePath(26, 3, 1.1, 128), glow: 9, line: 2.0, opacity: 0.42, dur: 21, color: '--wave-2' },
      { d: sinePath(44, 1.5, 2.4, 112), glow: 14, line: 1.6, opacity: 0.3, dur: 28, color: '--wave-3' },
    ],
    [],
  );

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-0 top-1/2 z-0 h-[160%] w-[min(48rem,124%)] -translate-y-1/2 overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to right, #000 50%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, #000 50%, transparent 100%)',
      }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: active ? 0.18 : 0 }}
    >
      {layers.map((l, i) => (
        <motion.svg
          key={i}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-y-0 left-0 h-full"
          style={{ width: '200%' }}
          animate={reduced ? undefined : { x: ['0%', '-50%'] }}
          transition={{ duration: l.dur, repeat: Infinity, ease: 'linear' }}
        >
          <defs>
            <linearGradient id={`wv-${gid}-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: `rgb(var(${l.color}))`, stopOpacity: 0 }} />
              <stop offset="20%" style={{ stopColor: `rgb(var(${l.color}))`, stopOpacity: l.opacity }} />
              <stop offset="70%" style={{ stopColor: `rgb(var(${l.color}))`, stopOpacity: l.opacity }} />
              <stop offset="100%" style={{ stopColor: `rgb(var(${l.color}))`, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {/* Soft glow ribbon */}
          <path
            d={l.d}
            fill="none"
            stroke={`url(#wv-${gid}-${i})`}
            strokeWidth={l.glow}
            strokeLinecap="round"
            style={{ filter: 'blur(6px)', opacity: 0.6 }}
          />
          {/* Crisp line */}
          <path
            d={l.d}
            fill="none"
            stroke={`url(#wv-${gid}-${i})`}
            strokeWidth={l.line}
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </motion.div>
  );
}
