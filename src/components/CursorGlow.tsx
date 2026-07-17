'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * A soft radial glow that follows the pointer, adding depth and interactivity.
 * Uses a rAF-throttled transform for smoothness and is skipped entirely on
 * touch devices and under reduced motion.
 */
export function CursorGlow() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;

    const el = ref.current;
    if (!el) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    const loop = () => {
      cx += (x - cx) * 0.12;
      cy += (y - cy) * 0.12;
      el.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full md:block"
      style={{
        marginLeft: '-260px',
        marginTop: '-260px',
        background:
          'radial-gradient(circle, rgb(var(--cyan) / 0.16), rgb(var(--blue) / 0.06) 42%, transparent 70%)',
        mixBlendMode: 'screen',
      }}
    />
  );
}
