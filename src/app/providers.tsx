'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { A11yProvider } from '@/components/a11y/A11yProvider';
import { IntroProvider } from '@/components/intro/IntroProvider';
import { PanelsProvider } from '@/components/panels/PanelsProvider';
import { PanelScroller } from '@/components/panels/PanelScroller';
import { SectionRail } from '@/components/panels/SectionRail';
import { ThemeSwitch } from '@/components/ThemeSwitch';
import { ThemeFx } from '@/components/ThemeFx';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
      <A11yProvider>
        <IntroProvider>
          <PanelsProvider>
            {children}
            <PanelScroller />
            <SectionRail />
            <ThemeFx />
            <ThemeSwitch />
          </PanelsProvider>
        </IntroProvider>
      </A11yProvider>
    </ThemeProvider>
  );
}
