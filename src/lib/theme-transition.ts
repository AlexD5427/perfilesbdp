/**
 * Runs a "live" theme change: instead of snapping colors, it arms a short
 * transition window (via the `.theme-anim` class on <html>, see globals.css) so
 * every color-bearing property eases to its new value, and it broadcasts a
 * `bdp:theme-change` event that the ambient FX layer listens to (shooting stars
 * for dark, sparkles for light).
 *
 * Kept framework-free so it can be called from any client component.
 */
export type ThemeName = 'light' | 'dark';

const CLASS = 'theme-anim';
const EVENT = 'bdp:theme-change';
const WINDOW_MS = 720;

let clearTimer: number | undefined;

export function runThemeChange(
  next: ThemeName,
  setTheme: (t: string) => void,
  reduced = false,
): void {
  if (typeof document === 'undefined') {
    setTheme(next);
    return;
  }
  const el = document.documentElement;

  // Broadcast so the FX layer can paint its subtle transition effect.
  window.dispatchEvent(new CustomEvent<{ to: ThemeName }>(EVENT, { detail: { to: next } }));

  if (reduced) {
    setTheme(next);
    return;
  }

  el.classList.add(CLASS);
  // Apply on the next frame so the transition is armed before the values flip.
  requestAnimationFrame(() => {
    setTheme(next);
  });

  window.clearTimeout(clearTimer);
  clearTimer = window.setTimeout(() => {
    el.classList.remove(CLASS);
  }, WINDOW_MS);
}

export const THEME_CHANGE_EVENT = EVENT;
