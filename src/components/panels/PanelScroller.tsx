'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { usePanels } from './PanelsProvider';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * The scroll brain of the panel experience. It renders nothing; it wires up:
 *
 *  1. A robust viewport-height custom property (`--app-height`) so panels stay
 *     exactly one screen tall regardless of mobile browser chrome or desktop
 *     toolbars — the "multi-screen" fix.
 *  2. Smooth, controlled scrolling. On desktop we use Lenis (buttery wheel
 *     smoothing) plus a gentle magnetic settle onto the nearest panel when the
 *     user stops. On touch / reduced-motion we defer to native scrolling with
 *     CSS proximity snap, which respects momentum and accessibility.
 *  3. Section tracking: an IntersectionObserver marks the most-visible panel as
 *     active (revealing it in the rail), while a throttled scroll handler feeds
 *     the continuous `progress` / `sectionFloat` refs consumed by the WebGL
 *     background — without ever re-rendering React on scroll.
 */
export function PanelScroller() {
  const reduced = useReducedMotion();
  const { _setActive, progressRef, sectionFloatRef, count, _registerScrollTo } = usePanels();

  // Keep a real-pixel viewport height in a CSS var (dvh fallback for old engines
  // and a stable value while mobile URL bars animate).
  useEffect(() => {
    const setH = () => {
      document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
    };
    setH();
    window.addEventListener('resize', setH);
    window.addEventListener('orientationchange', setH);
    return () => {
      window.removeEventListener('resize', setH);
      window.removeEventListener('orientationchange', setH);
    };
  }, []);

  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'));
    if (panels.length === 0) return;

    // Always start at the top ("siempre inicie en el primer panel").
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const root = document.documentElement;
    const isTouch =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const useLenis = !reduced && !isTouch;

    // Cache panel offsets + heights; recompute on resize to avoid layout thrash
    // on scroll. Panels whose content is taller than the viewport are marked so
    // the magnetic settle never fights the reader on long profiles.
    let tops: number[] = [];
    let heights: number[] = [];
    const measure = () => {
      tops = panels.map((p) => p.offsetTop);
      heights = panels.map((p) => p.offsetHeight);
      const vh = window.innerHeight;
      panels.forEach((p, i) => {
        // Tall panels opt out of native snap so touch scrolling stays free.
        p.style.scrollSnapAlign = heights[i] > vh * 1.06 ? 'none' : 'start';
      });
    };
    measure();

    // Native proximity snap for touch/reduced; Lenis handles the settle on desktop.
    root.style.scrollSnapType = useLenis ? 'none' : 'y proximity';

    let programmatic = false;

    // ---- Continuous progress (refs only; no React re-render) -------------
    let ticking = false;
    const computeProgress = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      // sectionFloat via interpolation across cached panel tops (robust to
      // panels that are taller than one screen).
      let idx = 0;
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= y + 1) idx = i;
        else break;
      }
      const start = tops[idx] ?? 0;
      const end = tops[idx + 1] ?? start + window.innerHeight;
      const frac = end > start ? (y - start) / (end - start) : 0;
      sectionFloatRef.current = Math.min(count - 1, idx + Math.min(1, Math.max(0, frac)));
    };
    const onScrollProgress = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(computeProgress);
      }
    };

    // ---- Active section via visibility -----------------------------------
    const ratios = new Map<number, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = Number((e.target as HTMLElement).dataset.panel);
          ratios.set(i, e.intersectionRatio);
        }
        let best = 0;
        let bestR = -1;
        ratios.forEach((r, i) => {
          if (r > bestR) {
            bestR = r;
            best = i;
          }
        });
        _setActive(best);
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    panels.forEach((p) => io.observe(p));

    // ---- Lenis smooth scroll (desktop) -----------------------------------
    let lenis: Lenis | null = null;
    let rafId = 0;
    if (useLenis) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    // ---- Programmatic navigation (rail / CTAs) ---------------------------
    const scrollToIndex = (i: number) => {
      const top = tops[i] ?? panels[i]?.offsetTop ?? 0;
      programmatic = true;
      _setActive(i);
      if (lenis) {
        lenis.scrollTo(top, {
          duration: 0.95,
          easing: (t) => 1 - Math.pow(1 - t, 4),
          onComplete: () => {
            programmatic = false;
          },
        });
      } else {
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
        window.setTimeout(() => {
          programmatic = false;
        }, 700);
      }
    };
    _registerScrollTo(scrollToIndex);

    // ---- Gentle magnetic settle (desktop only) ---------------------------
    let idle: number | undefined;
    const onScrollSettle = () => {
      if (!useLenis || programmatic) return;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (programmatic) return;
        const y = window.scrollY;
        const vh = window.innerHeight;

        // Which panel are we currently within? If its content is taller than the
        // screen, leave scrolling entirely free (the reported "push" bug).
        let cur = 0;
        for (let i = 0; i < tops.length; i++) {
          if (tops[i] <= y + vh * 0.4) cur = i;
          else break;
        }
        if (heights[cur] > vh * 1.06) return;

        let nearest = 0;
        let nd = Infinity;
        tops.forEach((t, i) => {
          const d = Math.abs(t - y);
          if (d < nd) {
            nd = d;
            nearest = i;
          }
        });
        if (heights[nearest] > vh * 1.06) return;
        // Only settle when comfortably close — a tighter window so it never
        // yanks the page while the visitor is still reading.
        if (nd > 3 && nd < vh * 0.22) scrollToIndex(nearest);
      }, 190);
    };

    const onScroll = () => {
      onScrollProgress();
      onScrollSettle();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const onResize = () => {
      measure();
      computeProgress();
    };
    window.addEventListener('resize', onResize);
    computeProgress();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(idle);
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      root.style.scrollSnapType = '';
      _registerScrollTo(() => {});
    };
  }, [reduced, count, _setActive, progressRef, sectionFloatRef, _registerScrollTo]);

  return null;
}
