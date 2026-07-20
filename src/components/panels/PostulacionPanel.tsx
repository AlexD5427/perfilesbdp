'use client';

import { ArrowRight, Rocket, GraduationCap, Briefcase, Wrench } from 'lucide-react';
import { PanelSection, PanelItem } from './PanelSection';
import { usePanels } from './PanelsProvider';
import { useSpotlight } from '../motion/useSpotlight';
import { esLinkValido } from '@/lib/parse';

/**
 * POSTULACIÓN — the closing panel. A translucent invitation with an
 * extra-premium CTA. Hovering (or touching) the button feeds the background a
 * glow boost so the whole circuit field brightens around the call to action.
 * Below it, three shortcut chips jump back to the requirement panels with a
 * smooth, controlled scroll.
 */
const SHORTCUTS = [
  { index: 1, label: 'Formación', icon: <GraduationCap className="h-4 w-4" aria-hidden /> },
  { index: 2, label: 'Experiencia', icon: <Briefcase className="h-4 w-4" aria-hidden /> },
  { index: 3, label: 'Conocimientos', icon: <Wrench className="h-4 w-4" aria-hidden /> },
];

export function PostulacionPanel({ index, link }: { index: number; link: string }) {
  const hasLink = esLinkValido(link);
  const { setCtaGlow, goTo } = usePanels();
  const spotlight = useSpotlight<HTMLDivElement>();

  return (
    <PanelSection index={index} id="postulacion" contentClassName="items-center text-center">
      <PanelItem
        {...spotlight}
        className="glass glass-edge glass-sheen glass-interactive relative mx-auto flex max-w-4xl flex-col items-center gap-6 overflow-hidden rounded-[2.75rem] px-6 py-16 sm:px-16 sm:py-20"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col items-center gap-6">
          <span className="relative grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-blue to-cyan text-white shadow-xl">
            <Rocket className="h-8 w-8" aria-hidden />
          </span>
          <h2 className="headline-cargo relative text-[clamp(2.1rem,6vw,4.2rem)] font-extrabold leading-[0.98]">
            ¿Listo para el siguiente paso?
          </h2>
          <p className="relative max-w-2xl text-base text-ink-soft sm:text-lg">
            Si tu perfil coincide con los requisitos de esta convocatoria, postúlate ahora y sé
            parte del Banco de Desarrollo Productivo BDP S.A.M.
          </p>
          {hasLink && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary btn-primary-xl group relative mt-2"
              onMouseEnter={() => setCtaGlow(true)}
              onMouseLeave={() => setCtaGlow(false)}
              onFocus={() => setCtaGlow(true)}
              onBlur={() => setCtaGlow(false)}
              onTouchStart={() => setCtaGlow(true)}
              onTouchEnd={() => setCtaGlow(false)}
            >
              Postularme
              <ArrowRight
                className="h-5 w-5 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </a>
          )}

          {/* Shortcuts back to the requirement panels. */}
          <div className="mt-4 flex flex-col items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.28em] text-ink-dim">
              O revisa de nuevo
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {SHORTCUTS.map((s) => (
                <button
                  key={s.index}
                  type="button"
                  onClick={() => goTo(s.index)}
                  className="btn-shortcut"
                >
                  {s.icon}
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PanelItem>
    </PanelSection>
  );
}
