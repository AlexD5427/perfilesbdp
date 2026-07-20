'use client';

import { useEffect, useRef, useState } from 'react';
import { Accessibility, X, Type, Contrast, Eye, Zap, RotateCcw } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useA11y } from './A11yProvider';
import { cn } from '@/lib/cn';

/**
 * Floating accessibility launcher + panel. Offers the full set of options for
 * people with different needs: text size, theme, high contrast, reduced
 * transparency, reduced motion and enhanced focus. All settings persist and are
 * applied to <html> immediately.
 */
export function AccessibilityPanel() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const a11y = useA11y();
  const { theme, setTheme } = useTheme();

  // Close on Escape and restore focus to the trigger.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Abrir centro de accesibilidad"
        className="glass glass-edge fixed bottom-5 left-5 z-[80] grid h-14 w-14 place-items-center rounded-full text-ink shadow-lg transition-transform hover:scale-105 focus-visible:scale-105"
      >
        <Accessibility className="h-6 w-6" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-start p-4 sm:items-center sm:justify-center sm:p-6">
          <button
            type="button"
            aria-label="Cerrar"
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="a11y-title"
            className="glass glass-edge relative z-10 w-full max-w-md rounded-3xl p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="a11y-title" className="text-xl font-bold">
                Accesibilidad
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar centro de accesibilidad"
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface/60"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {/* Font size */}
              <Group icon={<Type className="h-4 w-4" aria-hidden />} label="Tamaño del texto">
                <div className="flex items-center gap-2">
                  <SmallBtn onClick={a11y.decreaseFont} aria-label="Reducir tamaño del texto">
                    A−
                  </SmallBtn>
                  <span className="min-w-14 text-center text-sm tabular-nums text-ink-soft">
                    {Math.round(a11y.fontScale * 100)}%
                  </span>
                  <SmallBtn onClick={a11y.increaseFont} aria-label="Aumentar tamaño del texto">
                    A+
                  </SmallBtn>
                  <SmallBtn onClick={a11y.resetFont} aria-label="Restablecer tamaño del texto">
                    <RotateCcw className="h-4 w-4" aria-hidden />
                  </SmallBtn>
                </div>
              </Group>

              {/* Theme */}
              <Group icon={<Eye className="h-4 w-4" aria-hidden />} label="Tema">
                <SegGroup
                  value={theme === 'system' ? 'system' : theme === 'light' ? 'light' : 'dark'}
                  onChange={(v) => setTheme(v)}
                  options={[
                    { value: 'light', label: 'Claro' },
                    { value: 'dark', label: 'Oscuro' },
                    { value: 'system', label: 'Sistema' },
                  ]}
                />
              </Group>

              {/* Motion */}
              <Group icon={<Zap className="h-4 w-4" aria-hidden />} label="Movimiento">
                <SegGroup
                  value={a11y.motion}
                  onChange={(v) => a11y.setMotion(v as typeof a11y.motion)}
                  options={[
                    { value: 'system', label: 'Sistema' },
                    { value: 'full', label: 'Completo' },
                    { value: 'reduced', label: 'Reducido' },
                  ]}
                />
              </Group>

              {/* Toggles */}
              <Group icon={<Contrast className="h-4 w-4" aria-hidden />} label="Ajustes visuales">
                <div className="flex flex-col gap-2">
                  <Toggle
                    checked={a11y.contrast === 'high'}
                    onChange={(c) => a11y.setContrast(c ? 'high' : 'normal')}
                    label="Alto contraste"
                  />
                  <Toggle
                    checked={a11y.transparency === 'reduced'}
                    onChange={(c) => a11y.setTransparency(c ? 'reduced' : 'normal')}
                    label="Reducir transparencias"
                  />
                  <Toggle
                    checked={a11y.focus === 'enhanced'}
                    onChange={(c) => a11y.setFocus(c ? 'enhanced' : 'normal')}
                    label="Realzar foco del teclado"
                  />
                </div>
              </Group>

              <button
                type="button"
                onClick={a11y.reset}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full border border-border/20 px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface/60"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                Restablecer todo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Group({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-dim">
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}

function SmallBtn({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="grid h-9 min-w-9 place-items-center rounded-xl border border-border/20 bg-surface/40 px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface/70"
    >
      {children}
    </button>
  );
}

function SegGroup<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div
      role="radiogroup"
      className="flex gap-1 rounded-xl border border-border/20 bg-surface/30 p-1"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
            value === opt.value
              ? 'bg-primary text-white shadow'
              : 'text-ink-soft hover:bg-surface/60',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (c: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 rounded-xl px-1 py-1 text-left text-sm text-ink"
    >
      <span>{label}</span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-border/30',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </span>
    </button>
  );
}
