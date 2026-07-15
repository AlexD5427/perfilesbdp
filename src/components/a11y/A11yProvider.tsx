'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Accessibility preferences shared across the app. Persisted to localStorage
 * under a single key and applied to <html> data-attributes so the CSS in
 * globals.css can react (contrast, transparency, motion, focus, font scale).
 * A pre-paint bootstrap in layout.tsx applies stored values before hydration.
 */
export type Motion = 'system' | 'full' | 'reduced';
export type Contrast = 'normal' | 'high';
export type Transparency = 'normal' | 'reduced';
export type FocusMode = 'normal' | 'enhanced';

export interface A11yPrefs {
  fontScale: number;
  motion: Motion;
  contrast: Contrast;
  transparency: Transparency;
  focus: FocusMode;
}

const STORAGE_KEY = 'bdp.perfil.a11y';
const FONT_MIN = 0.9;
const FONT_MAX = 1.4;
const FONT_STEP = 0.05;

const DEFAULTS: A11yPrefs = {
  fontScale: 1,
  motion: 'system',
  contrast: 'normal',
  transparency: 'normal',
  focus: 'normal',
};

interface A11yContextValue extends A11yPrefs {
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  setMotion: (value: Motion) => void;
  setContrast: (value: Contrast) => void;
  setTransparency: (value: Transparency) => void;
  setFocus: (value: FocusMode) => void;
  reset: () => void;
}

const A11yContext = createContext<A11yContextValue | null>(null);

const clampFont = (v: number) =>
  Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(v * 100) / 100));

function apply(prefs: A11yPrefs) {
  const el = document.documentElement;
  el.style.setProperty('--a11y-font-scale', String(prefs.fontScale));
  el.setAttribute('data-contrast', prefs.contrast === 'high' ? 'high' : 'normal');
  el.setAttribute(
    'data-transparency',
    prefs.transparency === 'reduced' ? 'reduced' : 'normal',
  );
  el.setAttribute('data-focus', prefs.focus === 'enhanced' ? 'enhanced' : 'normal');
  const osReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduced = prefs.motion === 'reduced' || (prefs.motion === 'system' && osReduced);
  el.setAttribute('data-motion', reduced ? 'reduced' : 'full');
}

export function A11yProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULTS);

  // Hydrate from storage on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
  }, []);

  // Persist + apply on change.
  useEffect(() => {
    apply(prefs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, [prefs]);

  const value = useMemo<A11yContextValue>(
    () => ({
      ...prefs,
      increaseFont: () => setPrefs((p) => ({ ...p, fontScale: clampFont(p.fontScale + FONT_STEP) })),
      decreaseFont: () => setPrefs((p) => ({ ...p, fontScale: clampFont(p.fontScale - FONT_STEP) })),
      resetFont: () => setPrefs((p) => ({ ...p, fontScale: 1 })),
      setMotion: (motion) => setPrefs((p) => ({ ...p, motion })),
      setContrast: (contrast) => setPrefs((p) => ({ ...p, contrast })),
      setTransparency: (transparency) => setPrefs((p) => ({ ...p, transparency })),
      setFocus: (focus) => setPrefs((p) => ({ ...p, focus })),
      reset: () => setPrefs(DEFAULTS),
    }),
    [prefs],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y(): A11yContextValue {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error('useA11y must be used within A11yProvider');
  return ctx;
}

/** Resolve whether motion should be reduced right now (OS + in-app). */
export function useReducedMotion(): boolean {
  const { motion } = useA11y();
  const [osReduced, setOsReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setOsReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  if (motion === 'reduced') return true;
  if (motion === 'full') return false;
  return osReduced;
}
