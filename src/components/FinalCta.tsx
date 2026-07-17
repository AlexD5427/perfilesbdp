'use client';

import { ArrowRight } from 'lucide-react';
import { Reveal } from './motion/Reveal';
import { esLinkValido } from '@/lib/parse';

/** Closing call-to-action. No bottom dock (removed in the redesign). */
export function FinalCta({ link }: { link: string }) {
  const hasLink = esLinkValido(link);

  return (
    <section className="container-wide py-20 sm:py-28">
      <Reveal className="glass glass-edge glass-sheen mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-[2.5rem] px-6 py-14 text-center sm:px-16">
        <h2 className="text-gradient text-3xl font-extrabold sm:text-5xl">
          ¿Listo para el siguiente paso?
        </h2>
        <p className="max-w-2xl text-base text-ink-soft sm:text-lg">
          Si tu perfil coincide con los requisitos de esta convocatoria, postúlate ahora y sé parte
          del Banco de Desarrollo Productivo BDP S.A.M.
        </p>
        {hasLink && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary group mt-2"
          >
            Postularme
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        )}
      </Reveal>
    </section>
  );
}
