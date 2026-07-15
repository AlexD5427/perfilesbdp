'use client';

import { motion, type Variants } from 'framer-motion';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * TextReveal — reveals a heading word by word when it scrolls into view, with a
 * discreet, premium feel (slight rise + de-blur + fade, staggered). Under
 * reduced motion it renders the text plainly. Words wrap naturally and the full
 * phrase stays accessible via `aria-label`.
 */
const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } },
};

const word: Variants = {
  hidden: { opacity: 0, y: '0.5em', filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
  },
};

export function TextReveal({
  text,
  className,
  as = 'span',
}: {
  text: string;
  className?: string;
  as?: 'span' | 'h2' | 'h3';
}) {
  const reduced = useReducedMotion();
  const words = text.split(' ');

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{text}</Tag>;
  }

  const MotionTag = motion[as];

  return (
    <MotionTag
      className={cn('inline-block', className)}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-12% 0px' }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom" aria-hidden>
          <motion.span variants={word} className="inline-block will-change-transform">
            {w}
          </motion.span>
          {i < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </MotionTag>
  );
}
