'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { IntroSplash } from './IntroSplash';

/**
 * Coordinates the opening splash with the page's own entrance choreography.
 *
 * `revealed` starts false and flips to true exactly when the splash begins its
 * exit, so the page's staggered entrances (dock, hero, panel) start *as the
 * splash dissolves* — the two read as one continuous, complementary motion
 * rather than two separate animations.
 */
interface IntroContextValue {
  revealed: boolean;
}

const IntroContext = createContext<IntroContextValue>({ revealed: true });

export function IntroProvider({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);
  const value = useMemo<IntroContextValue>(() => ({ revealed }), [revealed]);

  return (
    <IntroContext.Provider value={value}>
      {children}
      <IntroSplash onReveal={reveal} />
    </IntroContext.Provider>
  );
}

/** Whether the splash has handed off to the page (safe default: true). */
export function useIntro(): IntroContextValue {
  return useContext(IntroContext);
}
