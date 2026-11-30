/**
 * Applies a saved theme before first paint. The build copies this function into
 * the page head, so it must not use anything declared outside its own body.
 */
export function applySavedTheme(): void {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.dataset.theme = saved;
  } catch {
    // Storage can be blocked; the system theme applies.
  }
}
