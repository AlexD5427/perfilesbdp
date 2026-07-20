'use client';

import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { usePanels } from './PanelsProvider';
import { useIntro } from '../intro/IntroProvider';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * A full-screen panel. Its content plays a coordinated entrance when the panel
 * becomes the active section and gracefully retreats when it leaves — the
 * "welcome the next panel" choreography. Motion is driven by the shared active
 * index (from the scroller's IntersectionObserver), so it stays perfectly in
 * sync with the reactive background and rail. Under reduced motion the content
 * is simply present and static.
 */
const container: Variants = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
};

export const panelItem: Variants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
  },
};

export function PanelSection({
  index,
  id,
  children,
  className,
  contentClassName,
}: {
  index: number;
  id: string;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  const { active } = usePanels();
  const { revealed } = useIntro();
  const reduced = useReducedMotion();
  const isActive = active === index && (revealed || reduced);

  const content = (
    <div
      className={cn(
        'relative z-10 flex flex-1 flex-col justify-center py-16 sm:py-24',
        contentClassName,
      )}
    >
      {children}
    </div>
  );

  return (
    <section id={id} data-panel={index} className={cn('panel', className)}>
      {reduced ? (
        content
      ) : (
        <motion.div
          className="relative z-10 flex flex-1 flex-col"
          variants={container}
          initial="hidden"
          animate={isActive ? 'show' : 'hidden'}
        >
          {content}
        </motion.div>
      )}
    </section>
  );
}

/** A single item that participates in the panel's staggered entrance. */
export function PanelItem({
  children,
  className,
  as = 'div',
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article' | 'span' | 'p' | 'h2';
} & Record<string, unknown>) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }
  const MotionTag = motion[as];
  return (
    <MotionTag className={className} variants={panelItem} {...rest}>
      {children}
    </MotionTag>
  );
}

/**
 * A big title that "unfolds" word by word. Words are nested motion children so
 * they stagger within the panel's own entrance timeline.
 */
const titleWrap: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const wordVariant: Variants = {
  hidden: { opacity: 0, y: '0.5em', filter: 'blur(10px)' },
  show: {
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] },
  },
};

export function TitleReveal({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;

  const words = text.split(' ');
  return (
    <motion.span className={cn('inline-block', className)} variants={titleWrap} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span className="inline-block will-change-transform" variants={wordVariant}>
            {w}
          </motion.span>
          {i < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  );
}
