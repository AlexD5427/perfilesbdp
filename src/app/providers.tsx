'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { A11yProvider } from '@/components/a11y/A11yProvider';
import { SmoothScroll } from '@/components/SmoothScroll';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <A11yProvider>
        <SmoothScroll />
        {children}
      </A11yProvider>
    </ThemeProvider>
  );
}
