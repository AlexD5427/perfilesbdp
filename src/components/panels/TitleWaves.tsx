'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * PlayStation-XMB-inspired ribbon waves that sit *behind* a panel title to mark
 * the current area. They fade in elegantly when the panel becomes active and
 * drift sideways at layered speeds. Colours come from theme tokens (blues in
 * dark, soft light-blues/whites in light) and everything is kept low-opacity so
 * it never competes with the title/subtitle text.
 */
const W = 1600; // viewBox width holding two periods for a seamless -50% loop
const H = 240;

function sinePath(amplitude: number, periods: number, phase: number, mid: number) {
  const steps = 64;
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
  width: number;
  opacity: number;
  dur: number;
  color: string;
}

export function TitleWaves({ active }: { active: boolean }) {
  const reduced = useReducedMotion();

  const layers = useMemo<Layer[]>(
    () => [
      { d: sinePath(30, 2, 0, 120), width: 2.4, opacity: 0.5, dur: 14, color: 'rgb(var(--cyan))' },
      { d: sinePath(22, 3, 1.1, 130), width: 2, opacity: 0.38, dur: 19, color: 'rgb(var(--blue))' },
      { d: sinePath(38, 1.5, 2.3, 112), width: 1.6, opacity: 0.3, dur: 26, color: 'rgb(var(--glass-highlight))' },
    ],
    [],
  );

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-0 top-1/2 -z-0 h-[150%] w-[min(46rem,120%)] -translate-y-1/2 overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to right, #000 55%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, #000 55%, transparent 100%)',
      }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: active ? 0.15 : 0 }}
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
          <path
            d={l.d}
            fill="none"
            stroke={l.color}
            strokeOpacity={l.opacity}
            strokeWidth={l.width}
            strokeLinecap="round"
            style={{ filter: 'blur(0.4px)' }}
          />
        </motion.svg>
      ))}
    </motion.div>
  );
}
