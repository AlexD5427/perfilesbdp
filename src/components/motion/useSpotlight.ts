'use client';

import { useCallback, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

/**
 * Drives the pointer-following border glow used by `.glass-interactive`. It
 * writes `--mx`/--my (in px, relative to the element) as the pointer moves and
 * toggles a `data-lit` flag so touch devices — where `:hover` is unreliable —
 * still light up briefly on contact. One listener per card, only while the
 * pointer is actually over it, so it stays cheap.
 */
export function useSpotlight<T extends HTMLElement = HTMLElement>() {
  const litTimer = useRef<number | undefined>(undefined);

  const onPointerMove = useCallback((e: ReactPointerEvent<T>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, []);

  const onPointerDown = useCallback((e: ReactPointerEvent<T>) => {
    if (e.pointerType !== 'touch') return;
    const el = e.currentTarget;
    el.dataset.lit = 'true';
    window.clearTimeout(litTimer.current);
    litTimer.current = window.setTimeout(() => {
      delete el.dataset.lit;
    }, 900);
  }, []);

  return { onPointerMove, onPointerDown };
}
