import type { Preview } from '@storybook/react';
import React from 'react';
import '../src/app/globals.css';
import { A11yProvider } from '../src/components/a11y/A11yProvider';

/**
 * Global Storybook config. Loads the design tokens/globals, wraps every story
 * in the A11yProvider (components rely on the accessibility context), and offers
 * a light/dark theme toggle that sets `data-theme` on <html>, mirroring how
 * next-themes drives the real app.
 */
const preview: Preview = {
  parameters: {
    layout: 'centered',
    backgrounds: { disable: true },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
  globalTypes: {
    theme: {
      description: 'Tema',
      defaultValue: 'dark',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Oscuro' },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', context.globals.theme as string);
        document.documentElement.setAttribute('data-motion', 'full');
        document.body.style.background = 'rgb(var(--bg))';
        document.body.style.padding = '2rem';
      }
      return (
        <A11yProvider>
          <Story />
        </A11yProvider>
      );
    },
  ],
};

export default preview;
