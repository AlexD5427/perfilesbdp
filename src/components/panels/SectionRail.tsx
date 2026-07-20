'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePanels } from './PanelsProvider';
import { SectionIcon } from './SectionIcons';
import { SECTIONS } from '@/lib/sections';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * Vertical progress + navigation rail pinned to the right edge.
 *
 * Sections are revealed one by one as the visitor scrolls (they must see the
 * content before they can jump around), descending from "Inicio" at the top.
 * The active node glows and pulses; every revealed node is a button that
 * smoothly scrolls to its panel. It is translucent, compact and touch-friendly.
 */
export function SectionRail() {
  const { active, maxReached, goTo } = usePanels();
  const reduced = useReducedMotion();

  return (
    <nav
      aria-label="Navegación por secciones"
      className="fixed right-2 top-1/2 z-40 -translate-y-1/2 sm:right-4"
    >
      <ol className="flex flex-col items-center gap-1.5 sm:gap-2">
        <AnimatePresence initial={false}>
          {SECTIONS.map((section, i) => {
            if (i > maxReached) return null;
            const isActive = i === active;
            const isDone = i < active;
            return (
              <motion.li
                key={section.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, x: 18, scale: 0.5 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, x: 18, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="flex flex-col items-center gap-1.5 sm:gap-2"
              >
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Ir a ${section.label}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="group relative grid place-items-center"
                >
                  {/* Hover / active label pill (to the left of the rail). */}
                  <span
                    className={cn(
                      'pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-all duration-300 sm:block',
                      'glass glass-edge',
                      isActive
                        ? 'text-cyan opacity-100'
                        : 'text-ink-soft opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                    )}
                  >
                    {section.label}
                  </span>

                  {/* Node */}
                  <span
                    className={cn(
                      'grid h-9 w-9 place-items-center rounded-2xl border transition-all duration-300 sm:h-10 sm:w-10',
                      isActive
                        ? 'border-transparent bg-gradient-to-br from-blue to-cyan text-white shadow-lg animate-rail-pulse'
                        : isDone
                          ? 'border-cyan/40 bg-surface/40 text-cyan backdrop-blur-md'
                          : 'border-border/20 bg-surface/30 text-ink-dim backdrop-blur-md hover:border-cyan/40 hover:text-cyan',
                    )}
                  >
                    <motion.span
                      animate={
                        reduced || !isActive
                          ? { scale: 1 }
                          : { scale: [1, 1.12, 1] }
                      }
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="grid place-items-center"
                    >
                      <SectionIcon id={section.id} className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
                    </motion.span>
                  </span>
                </button>

                {/* Connector to the next revealed node. */}
                {i < maxReached && (
                  <span
                    className={cn(
                      'h-3 w-[2px] rounded-full transition-colors duration-500 sm:h-4',
                      i < active ? 'bg-cyan/70' : 'bg-border/25',
                    )}
                  />
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </nav>
  );
}
