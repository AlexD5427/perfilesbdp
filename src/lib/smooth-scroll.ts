/**
 * Smoothly scroll to an element by id. Uses the active Lenis instance when
 * available (matching the page's smooth-scroll feel); otherwise falls back to
 * the native `scrollIntoView`. Safe to call from any client component.
 */
export function scrollToId(id: string): void {
  if (typeof window === 'undefined') return;
  const target = document.getElementById(id);
  if (!target) return;

  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset: -16 });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
