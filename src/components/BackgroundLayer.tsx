'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { LiquidBackground } from './LiquidBackground';

/**
 * Chooses the liquid background palette based on the active theme. Rendered
 * once at the page root, behind all content.
 */
const PALETTES: Record<'light' | 'dark', [string, string, string, string]> = {
  // [primary, cyan, green, deep base]
  dark: ['#004a8f', '#00b0d8', '#00ab4e', '#001b3a'],
  light: ['#8fc4ec', '#bfe6f2', '#bfe6cf', '#e7f0fb'],
};

const PARTICLE: Record<'light' | 'dark', string> = {
  dark: '#9fe6f5',
  light: '#3a7fb5',
};

export function BackgroundLayer() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Avoid a hydration mismatch: render the dark palette first (matches default
  // theme), then swap to the resolved one after mount.
  const key = mounted && resolvedTheme === 'light' ? 'light' : 'dark';
  return <LiquidBackground colors={PALETTES[key]} particleColor={PARTICLE[key]} />;
}
