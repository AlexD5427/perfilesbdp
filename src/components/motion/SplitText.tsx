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
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(' ');

  return (
    <span className={cn('inline-block', className)} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {word.split('').map((char, ci) => (
            <motion.span
              key={ci}
              className="inline-block will-change-transform"
              initial={{ y: '120%', opacity: 0, rotateX: -60 }}
              animate={{ y: '0%', opacity: 1, rotateX: 0 }}
              transition={{
                delay: delay + (wi * 4 + ci) * stagger,
                duration: 0.75,
                ease: [0.2, 0.8, 0.2, 1],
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
