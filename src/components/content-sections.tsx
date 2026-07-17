'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { partes, parseExperiencia } from '@/lib/parse';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/** Section heading with a glass index badge, optional icon and a gradient rule. */
export function SectionHead({
  num,
  title,
  icon,
}: {
  num: string;
  title: string;
  icon?: ReactNode;
}) {
  return (
    <Reveal className="mb-9 flex items-center gap-4 sm:gap-5">
      <span
        aria-hidden
        className="glass glass-edge grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-cyan sm:h-16 sm:w-16"
      >
        {icon ?? (
          <span className="bg-gradient-to-b from-ink to-cyan bg-clip-text text-2xl font-black text-transparent">
            {num}
          </span>
        )}
      </span>
      <div className="min-w-0">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-cyan">
          {num}
        </span>
        <h2 className="text-2xl font-bold sm:text-3xl md:text-[2.5rem]">{title}</h2>
      </div>
      <span className="ml-2 hidden h-px flex-1 bg-gradient-to-r from-border/40 to-transparent sm:block" />
    </Reveal>
  );
}

/** A glass card wrapping a titled list, with an optional icon and count badge. */
export function InfoCard({
  title,
  children,
  delay = 0,
  icon,
  count,
}: {
  title: string;
  children: ReactNode;
  delay?: number;
  icon?: ReactNode;
  count?: number;
}) {
  return (
    <Reveal
      delay={delay}
      as="article"
      className="glass glass-edge card-lift h-full rounded-3xl p-6 sm:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-cyan">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-cyan to-green text-white shadow-md">
            {icon ?? <span className="h-2.5 w-2.5 rounded-sm bg-white/90" />}
          </span>
          {title}
        </h3>
        {typeof count === 'number' && count > 0 && (
          <span className="shrink-0 rounded-full border border-border/15 bg-surface/40 px-2.5 py-1 text-xs font-semibold tabular-nums text-ink-dim">
            {count}
          </span>
        )}
      </div>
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
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ delay: i * 0.06, duration: 0.5 }}
          className="group flex items-start gap-3 rounded-2xl border border-border/10 bg-surface/30 p-3.5 transition-colors hover:border-cyan/30 hover:bg-surface/60"
        >
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-gradient-to-br from-green to-cyan transition-transform group-hover:scale-110">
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
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ delay: i * 0.08, duration: 0.6 }}
            className={cn(
              'flex items-center gap-5 rounded-2xl border p-4 transition-transform hover:-translate-y-0.5 sm:p-5',
              num
                ? 'border-cyan/20 bg-gradient-to-br from-blue/20 to-cyan/5'
                : 'border-border/12 bg-surface/30',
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
