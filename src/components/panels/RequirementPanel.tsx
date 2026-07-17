'use client';

import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Check } from 'lucide-react';
import { PanelSection, PanelItem, TitleReveal } from './PanelSection';
import { partes, parseExperiencia } from '@/lib/parse';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * A full-screen requirements panel (Formación / Experiencia / Conocimientos).
 * A large title unfolds, then the data groups reveal their items in a staggered
 * cascade that inherits the panel's entrance timeline. Content is sized to breathe
 * on a full screen while keeping the Liquid-Glass language.
 */
export interface RequirementGroup {
  title: string;
  icon: ReactNode;
  value: string;
  kind: 'list' | 'exp';
}

const gridStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const cardStagger: Variants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1], staggerChildren: 0.07, delayChildren: 0.1 },
  },
};
const listItem: Variants = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } },
};

export function RequirementPanel({
  index,
  id,
  num,
  eyebrow,
  title,
  icon,
  groups,
}: {
  index: number;
  id: string;
  num: string;
  eyebrow: string;
  title: string;
  icon: ReactNode;
  groups: RequirementGroup[];
}) {
  const reduced = useReducedMotion();
  const Grid = reduced ? 'div' : motion.div;
  const gridProps = reduced ? {} : { variants: gridStagger };

  return (
    <PanelSection index={index} id={id}>
      <div className="container-wide">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3 sm:mb-12 sm:gap-6">
          <PanelItem className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue to-cyan text-white shadow-xl sm:h-20 sm:w-20 sm:rounded-3xl">
            {icon}
          </PanelItem>
          <div className="min-w-0">
            <PanelItem
              as="span"
              className="mb-1 block text-[10px] font-bold uppercase tracking-[0.24em] text-cyan sm:text-sm sm:tracking-[0.34em]"
            >
              {num} · {eyebrow}
            </PanelItem>
            <h2 className="text-[clamp(1.9rem,6.5vw,4.6rem)] font-extrabold leading-[0.98]">
              <TitleReveal text={title} className="headline-cargo" />
            </h2>
          </div>
        </div>

        {/* Groups */}
        <Grid
          {...gridProps}
          className={cn(
            'grid gap-4 sm:gap-6',
            groups.length > 1 ? 'md:grid-cols-2' : 'md:grid-cols-1',
          )}
        >
          {groups.map((group, i) => (
            <GroupCard key={i} group={group} reduced={reduced} />
          ))}
        </Grid>
      </div>
    </PanelSection>
  );
}

function GroupCard({ group, reduced }: { group: RequirementGroup; reduced: boolean }) {
  const items = partes(group.value);
  const Card = reduced ? 'article' : motion.article;
  const cardProps = reduced ? {} : { variants: cardStagger };

  return (
    <Card
      {...cardProps}
      className="glass glass-edge card-lift h-full rounded-3xl p-5 sm:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-cyan sm:text-base">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan to-green text-white shadow-md">
            {group.icon}
          </span>
          {group.title}
        </h3>
        {items.length > 0 && (
          <span className="shrink-0 rounded-full border border-border/15 bg-surface/40 px-2.5 py-1 text-xs font-semibold tabular-nums text-ink-dim">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-ink-dim">No especificado</p>
      ) : group.kind === 'exp' ? (
        <ExperienceItems items={items} reduced={reduced} />
      ) : (
        <ListItems items={items} reduced={reduced} />
      )}
    </Card>
  );
}

function ListItems({ items, reduced }: { items: string[]; reduced: boolean }) {
  const Li = reduced ? 'li' : motion.li;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((text, i) => (
        <Li
          key={i}
          {...(reduced ? {} : { variants: listItem })}
          className="group flex items-start gap-3 rounded-2xl border border-border/10 bg-surface/30 p-3.5 transition-colors hover:border-cyan/30 hover:bg-surface/60"
        >
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-gradient-to-br from-green to-cyan transition-transform group-hover:scale-110">
            <Check className="h-3.5 w-3.5 text-white" aria-hidden strokeWidth={3} />
          </span>
          <span className="text-[15px] leading-relaxed text-ink-soft sm:text-base">{text}</span>
        </Li>
      ))}
    </ul>
  );
}

function ExperienceItems({ items, reduced }: { items: string[]; reduced: boolean }) {
  const Div = reduced ? 'div' : motion.div;
  return (
    <div className="flex flex-col gap-4">
      {items.map((segment, i) => {
        const { num, unidad, texto } = parseExperiencia(segment);
        return (
          <Div
            key={i}
            {...(reduced ? {} : { variants: listItem })}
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
          </Div>
        );
      })}
    </div>
  );
}
