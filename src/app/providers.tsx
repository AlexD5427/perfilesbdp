'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { A11yProvider } from '@/components/a11y/A11yProvider';
import { PanelsProvider } from '@/components/panels/PanelsProvider';
import { PanelScroller } from '@/components/panels/PanelScroller';
import { SectionRail } from '@/components/panels/SectionRail';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <A11yProvider>
        <PanelsProvider>
          {children}
          <PanelScroller />
          <SectionRail />
        </PanelsProvider>
      </A11yProvider>
    </ThemeProvider>
  );
}
