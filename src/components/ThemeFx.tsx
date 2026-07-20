'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { THEME_CHANGE_EVENT, type ThemeName } from '@/lib/theme-transition';

/**
 * Ambient theme-change FX. Sits *behind* the content so it never obscures text:
 * on switching to dark it rains a few soft shooting stars; on switching to
 * light it scatters subtle sparkles. Each burst lives for ~1.2s and then clears
 * itself. Purely decorative and disabled under reduced motion.
 */
interface Burst {
  id: number;
  to: ThemeName;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function ThemeFx() {
  const reduced = useReducedMotion();
  const [burst, setBurst] = useState<Burst | null>(null);

  useEffect(() => {
    if (reduced) return;
    let idle: number | undefined;
    const onChange = (e: Event) => {
      const to = (e as CustomEvent<{ to: ThemeName }>).detail?.to ?? 'dark';
      setBurst({ id: Date.now(), to });
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setBurst(null), 1250);
    };
    window.addEventListener(THEME_CHANGE_EVENT, onChange as EventListener);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, onChange as EventListener);
      window.clearTimeout(idle);
    };
  }, [reduced]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: -5 }}>
      <AnimatePresence>
        {burst && (burst.to === 'dark' ? <Stars key={burst.id} /> : <Sparkles key={burst.id} />)}
      </AnimatePresence>
    </div>
  );
}

function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 8 }, () => ({
        top: rand(4, 55),
        left: rand(10, 92),
        len: rand(120, 260),
        angle: rand(22, 42),
        delay: rand(0, 0.35),
        dur: rand(0.7, 1.0),
      })),
    [],
  );
  return (
    <>
      {stars.map((s, i) => {
        const rad = (s.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * s.len;
        const dy = Math.sin(rad) * s.len;
        return (
          <motion.div
            key={i}
            className="absolute h-[2px] rounded-full"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: s.len,
              transformOrigin: 'left center',
              rotate: `${s.angle}deg`,
              background:
                'linear-gradient(90deg, rgb(var(--cyan) / 0) 0%, rgb(var(--cyan) / 0.65) 60%, rgba(255,255,255,0.95) 100%)',
              boxShadow: '0 0 8px rgb(var(--cyan) / 0.6)',
            }}
            initial={{ opacity: 0, x: -dx * 0.5, y: -dy * 0.5 }}
            animate={{ opacity: [0, 0.9, 0], x: dx * 0.5, y: dy * 0.5 }}
            transition={{ duration: s.dur, delay: s.delay, ease: [0.2, 0.7, 0.2, 1] }}
          />
        );
      })}
    </>
  );
}

function Sparkles() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, () => ({
        top: rand(6, 92),
        left: rand(6, 94),
        size: rand(6, 14),
        delay: rand(0, 0.5),
        dur: rand(0.6, 1.0),
      })),
    [],
  );
  return (
    <>
      {sparks.map((s, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0, rotate: 0 }}
          animate={{ opacity: [0, 0.85, 0], scale: [0, 1, 0.4], rotate: 90 }}
          transition={{ duration: s.dur, delay: s.delay, ease: 'easeOut' }}
        >
          <svg viewBox="0 0 24 24" className="h-full w-full">
            <path
              d="M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z"
              fill="rgb(var(--cyan) / 0.9)"
              style={{ filter: 'drop-shadow(0 0 4px rgb(var(--cyan) / 0.7))' }}
            />
          </svg>
        </motion.div>
      ))}
    </>
  );
}
