'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { SECTION_COUNT } from '@/lib/sections';

/**
 * Shared state for the panel experience.
 *
 * Two kinds of values live here on purpose:
 *  - Discrete React state (`active`, `maxReached`) changes rarely (once per
 *    panel) and drives the navigation rail + background section targets.
 *  - High-frequency values (`progress`, `pointer`, `ctaGlow`) are kept in refs
 *    and read inside the WebGL render loop, so scrolling and pointer motion
 *    never trigger React re-renders — critical for a steady 60fps.
 */
interface PanelsContextValue {
  active: number;
  maxReached: number;
  count: number;
  /** Smoothly scroll to a panel index (assigned by the scroller). */
  goTo: (index: number) => void;
  /** Overall scroll progress, 0..1. */
  progressRef: MutableRefObject<number>;
  /** Continuous section position, 0..count-1. */
  sectionFloatRef: MutableRefObject<number>;
  /** Normalised pointer, each axis in -1..1. */
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  /** 0..1 glow boost driven by hovering the final CTA. */
  ctaGlowRef: MutableRefObject<number>;
  setCtaGlow: (on: boolean) => void;
  // Internal — used by the scroller to publish scroll state.
  _setActive: (index: number) => void;
  _reveal: (index: number) => void;
  _registerScrollTo: (fn: (index: number) => void) => void;
}

const PanelsContext = createContext<PanelsContextValue | null>(null);

export function PanelsProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [maxReached, setMaxReached] = useState(0);

  const progressRef = useRef(0);
  const sectionFloatRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const ctaGlowRef = useRef(0);
  const scrollToRef = useRef<((index: number) => void) | null>(null);

  const _setActive = useCallback((index: number) => {
    setActive((prev) => (prev === index ? prev : index));
    setMaxReached((prev) => (index > prev ? index : prev));
  }, []);

  const _reveal = useCallback((index: number) => {
    setMaxReached((prev) => (index > prev ? index : prev));
  }, []);

  const _registerScrollTo = useCallback((fn: (index: number) => void) => {
    scrollToRef.current = fn;
  }, []);

  const goTo = useCallback((index: number) => {
    scrollToRef.current?.(Math.max(0, Math.min(SECTION_COUNT - 1, index)));
  }, []);

  const setCtaGlow = useCallback((on: boolean) => {
    ctaGlowRef.current = on ? 1 : 0;
  }, []);

  // A single global pointer listener feeds the background parallax. Kept here
  // (not per-consumer) so there is exactly one lightweight, passive listener.
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      pointerRef.current.x = (t.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (t.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);

  const value = useMemo<PanelsContextValue>(
    () => ({
      active,
      maxReached,
      count: SECTION_COUNT,
      goTo,
      progressRef,
      sectionFloatRef,
      pointerRef,
      ctaGlowRef,
      setCtaGlow,
      _setActive,
      _reveal,
      _registerScrollTo,
    }),
    [active, maxReached, goTo, setCtaGlow, _setActive, _reveal, _registerScrollTo],
  );

  return <PanelsContext.Provider value={value}>{children}</PanelsContext.Provider>;
}

export function usePanels(): PanelsContextValue {
  const ctx = useContext(PanelsContext);
  if (!ctx) throw new Error('usePanels must be used within a PanelsProvider');
  return ctx;
}
