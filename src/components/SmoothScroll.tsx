'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * Native-feeling smooth scrolling powered by Lenis, synced with GSAP
 * ScrollTrigger so scroll-driven animations stay in lockstep with the smoothed
 * scroll position. Disabled entirely under reduced motion, where the browser's
 * default (instant) scrolling is used — this preserves accessibility and never
 * hijacks navigation (anchor links, keyboard, etc. keep working).
 *
 * The active Lenis instance is exposed on `window.__lenis` so anchor buttons
 * (see `scrollToId`) can request a smooth programmatic scroll.
 */
declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      window.__lenis = undefined;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    window.__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onRaf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onRaf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onRaf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, [reduced]);

  return null;
}
