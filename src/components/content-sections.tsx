'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { TextReveal } from './motion/TextReveal';
import { partes, parseExperiencia } from '@/lib/parse';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/** Section heading with a big translucent index number and a gradient rule. */
export function SectionHead({ num, title }: { num: string; title: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="mb-8 flex items-center gap-4 sm:gap-5">
      <motion.span
        aria-hidden
        initial={reduced ? false : { opacity: 0, x: -30 }}
        whileInView={{ opacity: 0.25, x: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className="bg-gradient-to-b from-ink to-cyan bg-clip-text text-4xl font-black leading-none text-transparent sm:text-6xl"
      >
        {num}
      </motion.span>
      <h2 className="text-xl font-bold sm:text-3xl md:text-4xl">
        <TextReveal text={title} />
      </h2>
      <motion.span
        aria-hidden
        initial={reduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.1 }}
        className="h-px flex-1 origin-left bg-gradient-to-r from-border/40 to-transparent"
      />
    </div>
  );
}

/** A glass card wrapping a titled list. */
export function InfoCard({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} as="article" className="glass glass-edge h-full rounded-3xl p-6 sm:p-8">
      <h3 className="mb-5 flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-cyan">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-cyan to-green shadow-md">
          <span className="h-2.5 w-2.5 rounded-sm bg-white/90" />
        </span>
        {title}
      </h3>
      {children}
    </Reveal>
  );
}

/** Staggered checklist for formation/knowledge fields. */
export function ItemList({ value }: { value: string }) {
  const reduced = useReducedMotion();
  const items = partes(value);

  if (items.length === 0) {
    return <p className="text-ink-dim">No especificado</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((text, i) => (
        <motion.li
          key={i}
          initial={reduced ? false : { opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ delay: i * 0.06, duration: 0.5 }}
          className="group flex items-start gap-3 rounded-2xl border border-border/10 bg-surface/30 p-3.5 transition-colors hover:bg-surface/60"
        >
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-gradient-to-br from-green to-cyan">
            <Check className="h-3.5 w-3.5 text-white" aria-hidden strokeWidth={3} />
          </span>
          <span className="text-[15px] leading-relaxed text-ink-soft sm:text-base">{text}</span>
        </motion.li>
      ))}
    </ul>
  );
}

/** Experience list with big highlighted durations. */
export function ExperienceList({ value }: { value: string }) {
  const reduced = useReducedMotion();
  const items = partes(value);

  if (items.length === 0) {
    return <p className="text-ink-dim">No especificado</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((segment, i) => {
        const { num, unidad, texto } = parseExperiencia(segment);
        return (
          <motion.div
            key={i}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ delay: i * 0.08, duration: 0.6 }}
            className={cn(
              'flex items-center gap-5 rounded-2xl border border-border/12 p-4 transition-transform hover:-translate-y-0.5 sm:p-5',
              num
                ? 'bg-gradient-to-br from-blue/20 to-cyan/5'
                : 'bg-surface/30',
            )}
          >
            {num && (
              <div className="shrink-0 text-center leading-none">
                <span className="bg-gradient-to-b from-ink to-cyan bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
                  {num}
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-ink-dim">
                  {unidad}
                </span>
              </div>
            )}
            <p className="text-[15px] font-medium leading-relaxed text-ink-soft sm:text-lg">
              {texto || 'de experiencia'}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
