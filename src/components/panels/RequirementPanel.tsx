'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { PanelSection, PanelItem, TitleReveal } from './PanelSection';
import { TitleWaves } from './TitleWaves';
import { usePanels } from './PanelsProvider';
import { useSpotlight } from '../motion/useSpotlight';
import { partes, parseExperiencia } from '@/lib/parse';
import { useReducedMotion } from '@/components/a11y/A11yProvider';
import { cn } from '@/lib/cn';

/**
 * A full-screen requirements panel (Formación / Experiencia / Conocimientos).
 * A large title unfolds over PS3-style waves, the data groups reveal their
 * items in a staggered cascade, and — once you've had ~2s to read — a premium
 * "next panel" button fades in at the top-right, inviting you onward.
 */
export interface RequirementGroup {
  title: string;
  icon: ReactNode;
  value: string;
  kind: 'list' | 'exp';
}

const gridStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.18 } },
};
const cardStagger: Variants = {
  hidden: { opacity: 0, y: 34, filter: 'blur(10px)', scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    scale: 1,
    transition: { duration: 0.62, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08, delayChildren: 0.12 },
  },
};
const listItem: Variants = {
  hidden: { opacity: 0, x: -20, filter: 'blur(6px)' },
  show: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

export function RequirementPanel({
  index,
  id,
  num,
  eyebrow,
  title,
  icon,
  groups,
  nextLabel,
}: {
  index: number;
  id: string;
  num: string;
  eyebrow: string;
  title: string;
  icon: ReactNode;
  groups: RequirementGroup[];
  nextLabel: string;
}) {
  const reduced = useReducedMotion();
  const { active, goTo } = usePanels();
  const isActive = active === index;
  const Grid = reduced ? 'div' : motion.div;
  const gridProps = reduced ? {} : { variants: gridStagger };

  // Reveal the "next panel" hint only after the visitor has had a moment here.
  const [showNext, setShowNext] = useState(false);
  useEffect(() => {
    if (!isActive) {
      setShowNext(false);
      return;
    }
    const t = window.setTimeout(() => setShowNext(true), 2000);
    return () => window.clearTimeout(t);
  }, [isActive]);

  return (
    <PanelSection index={index} id={id}>
      <div className="container-wide">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4 sm:mb-12">
          <div className="relative flex min-w-0 items-center gap-3 sm:gap-6">
            <TitleWaves active={isActive} />
            <PanelItem className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue to-cyan text-white shadow-xl sm:h-20 sm:w-20 sm:rounded-3xl">
              {icon}
            </PanelItem>
            <div className="relative z-10 min-w-0">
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

          {/* Premium "see next panel" hint (desktop; wrapped so the wrapper —
              not the display:inline-flex button — controls responsive hiding). */}
          <div className="hidden shrink-0 sm:block">
            <AnimatePresence>
              {showNext && !reduced && (
                <motion.button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  initial={{ opacity: 0, x: 26, scale: 0.82 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 26, scale: 0.82 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  style={{ '--orbit-strength': 0.5, '--orbit-dur': '6.5s' } as React.CSSProperties}
                  className="btn-next edge-orbit mt-1"
                >
                  {nextLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </motion.button>
              )}
              {showNext && reduced && (
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  className="btn-next mt-1"
                >
                  {nextLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              )}
            </AnimatePresence>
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

        {/* On small screens the hint sits under the content so it never overflows. */}
        {showNext && (
          <div className="mt-6 flex justify-center sm:hidden">
            <button type="button" onClick={() => goTo(index + 1)} className="btn-next">
              {nextLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </PanelSection>
  );
}

function GroupCard({ group, reduced }: { group: RequirementGroup; reduced: boolean }) {
  const items = partes(group.value);
  const spotlight = useSpotlight<HTMLElement>();
  const Card = reduced ? 'article' : motion.article;
  const cardProps = reduced ? {} : { variants: cardStagger, ...spotlight };

  return (
    <Card
      {...cardProps}
      className="glass glass-edge glass-interactive h-full rounded-3xl p-5 sm:p-8"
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
              <motion.div
                className="shrink-0 text-center leading-none"
                initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                whileInView={reduced ? undefined : { scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.1 + i * 0.06 }}
              >
                <span className="bg-gradient-to-b from-ink to-cyan bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
                  {num}
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-ink-dim">
                  {unidad}
                </span>
              </motion.div>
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
