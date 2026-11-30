import { all, byId } from './dom';

// Opens and closes the menu that small screens use instead of the row of links.
function initMenu(nav: HTMLElement): void {
  const button = byId<HTMLButtonElement>('menu');
  const set = (open: boolean): void => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };

  button.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (!nav.contains(target) || target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    set(false);
    button.focus();
  });
}

/** Highlights the navigation link for the section being read, and runs the menu. */
export function initNav(): void {
  const links = all<HTMLAnchorElement>('nav .links a');
  const sections = links.map((link) => byId(link.hash.slice(1)));
  let current: HTMLAnchorElement | undefined;
  let queued = false;

  function update(): void {
    queued = false;
    const line = window.innerHeight * 0.35;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    // The last section can be too short to reach the line, so the end of the page selects it.
    const index = atEnd
      ? sections.length - 1
      : sections.reduce((found, section, i) => (section.getBoundingClientRect().top <= line ? i : found), -1);
    const next: HTMLAnchorElement | undefined = links[index];
    if (next === current) return;

    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'true');
    current = next;
  }

  function queue(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  initMenu(links[0].closest('nav')!);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}
