'use client';

import { ArrowUpRight } from 'lucide-react';
import { BdpLogo } from './BdpLogo';
import { Reveal } from './motion/Reveal';
import { esLinkValido } from '@/lib/parse';

/**
 * Closing footer with the bank brand, a short line and (when available) the
 * application link. Purely presentational; keeps the page feeling complete
 * instead of ending abruptly after the CTA.
 */
export function Footer({ link }: { link: string }) {
  const hasLink = esLinkValido(link);
  const year = new Date().getFullYear();

  return (
    <footer className="container-wide pb-14">
      <Reveal className="glass glass-edge flex flex-col items-center gap-6 rounded-[2rem] px-6 py-9 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-3">
          <span className="grid place-items-center rounded-2xl bg-white/95 px-3 py-1.5 shadow-md">
            <BdpLogo className="h-7 w-auto" />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight">Banco de Desarrollo Productivo</p>
            <p className="text-xs text-ink-dim">BDP S.A.M. · Bolivia</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 sm:items-end">
          {hasLink && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan transition-colors hover:text-ink"
            >
              Ir a la postulación
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          )}
          <p className="text-xs text-ink-dim">
            © {year} BDP S.A.M. · Perfil de cargo de la convocatoria.
          </p>
        </div>
      </Reveal>
    </footer>
  );
}
