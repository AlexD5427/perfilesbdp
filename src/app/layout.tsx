import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Perfil de Cargo · BDP S.A.M.',
  description:
    'Perfil de cargo del Banco de Desarrollo Productivo BDP S.A.M. Conoce los requisitos de formación, experiencia y conocimientos de la convocatoria.',
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e7f0fb' },
    { media: '(prefers-color-scheme: dark)', color: '#001229' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

/**
 * Applies persisted accessibility + theme preferences BEFORE first paint to
 * avoid a flash. Kept tiny and dependency-free.
 */
const bootstrap = `
(function () {
  try {
    var el = document.documentElement;
    var a = JSON.parse(localStorage.getItem('bdp.perfil.a11y') || '{}');
    el.style.setProperty('--a11y-font-scale', String(a.fontScale || 1));
    if (a.contrast === 'high') el.setAttribute('data-contrast', 'high');
    if (a.transparency === 'reduced') el.setAttribute('data-transparency', 'reduced');
    if (a.focus === 'enhanced') el.setAttribute('data-focus', 'enhanced');
    var osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var m = a.motion || 'system';
    el.setAttribute('data-motion', (m === 'reduced' || (m === 'system' && osReduced)) ? 'reduced' : 'full');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Exo 2 via CDN with graceful fallback to system fonts if unreachable.
            (Avoids next/font build-time fetch, which fails in offline builds.) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,300..900;1,300..900&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
