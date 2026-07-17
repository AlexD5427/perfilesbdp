'use client';

import { ArrowRight, Rocket } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { esLinkValido } from '@/lib/parse';

/** Closing call-to-action with a decorative brand glow. */
export function FinalCta({ link }: { link: string }) {
  const hasLink = esLinkValido(link);

  return (
    <section className="container-wide py-20 sm:py-28">
      <Reveal className="glass glass-edge glass-sheen relative mx-auto flex max-w-4xl flex-col items-center gap-5 overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-16">
        {/* Decorative brand glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan/25 blur-3xl"
        />
        <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue to-cyan text-white shadow-lg">
          <Rocket className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="text-gradient relative text-3xl font-extrabold sm:text-5xl">
          ¿Listo para el siguiente paso?
        </h2>
        <p className="relative max-w-2xl text-base text-ink-soft sm:text-lg">
          Si tu perfil coincide con los requisitos de esta convocatoria, postúlate ahora y sé parte
          del Banco de Desarrollo Productivo BDP S.A.M.
        </p>
        {hasLink && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary group relative mt-2"
          >
            Postularme
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        )}
      </Reveal>
    </section>
  );
}
