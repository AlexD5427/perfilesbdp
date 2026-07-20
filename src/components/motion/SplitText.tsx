'use client';

import { motion } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * Animate a heading in per-word/character with a springy rise. Under reduced
 * motion it renders the text plainly. Words are kept intact (wrapped) so the
 * text wraps naturally and stays selectable/readable.
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.03,
  play = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Gate the animation so it can start in sync with a parent (e.g. the intro). */
  play?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(' ');
  const hidden = { y: '120%', opacity: 0, rotateX: -55 };

  return (
    <span className={cn('inline-block', className)} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {word.split('').map((char, ci) => (
            <motion.span
              key={ci}
              className="inline-block will-change-transform"
              initial={hidden}
              animate={play ? { y: '0%', opacity: 1, rotateX: 0 } : hidden}
              transition={{
                delay: delay + (wi * 4 + ci) * stagger,
                duration: 0.72,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {char}
            </motion.span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}
