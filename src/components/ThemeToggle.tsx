'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Compact light/dark toggle. Renders a stable placeholder until mounted to
 * avoid hydration mismatches (theme is only known on the client).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-full border border-border/20 bg-surface/30 text-ink transition-colors hover:bg-surface/60',
        className,
      )}
      aria-label={mounted ? (isDark ? 'Activar tema claro' : 'Activar tema oscuro') : 'Cambiar tema'}
    >
      {mounted && !isDark ? (
        <Moon className="h-5 w-5" aria-hidden />
      ) : (
        <Sun className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
