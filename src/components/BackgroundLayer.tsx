'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { CircuitBackground } from './background/CircuitBackground';
import { usePanels } from './panels/PanelsProvider';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * Root background: a static gradient base (`.scene-base`) for depth, with the
 * interactive circuit network layered on top. Under reduced motion (or before
 * mount) only the static base is shown, so nothing depends on WebGL to be
 * legible. The network reads live scroll/pointer refs from the panels context
 * so it can react to the active section without re-rendering React.
 */
export function BackgroundLayer() {
  const { resolvedTheme } = useTheme();
  const reduced = useReducedMotion();
  const { active, progressRef, sectionFloatRef, pointerRef, ctaGlowRef } = usePanels();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const theme = mounted && resolvedTheme === 'light' ? 'light' : 'dark';

  return (
    <>
      <div aria-hidden className="scene-base" />
      {mounted && !reduced && (
        <CircuitBackground
          theme={theme}
          active={active}
          refs={{ progressRef, sectionFloatRef, pointerRef, ctaGlowRef }}
        />
      )}
    </>
  );
}
