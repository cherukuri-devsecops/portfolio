import { all, byId } from './dom';

/** Highlights the navigation link for the section being read. */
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
    current = next;
    if (!next) return;
    next.setAttribute('aria-current', 'true');
    // On narrow screens the links scroll sideways; keep the current one in view.
    const strip = next.parentElement!;
    strip.scrollTo({ left: next.offsetLeft - (strip.clientWidth - next.offsetWidth) / 2 });
  }

  function queue(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}
