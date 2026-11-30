import { all } from './dom';

/** Cards tilt toward the mouse. */
export function initTilt(): void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  for (const card of all('.stats .card, .expertise .card, .projects .card, .skills .card, .edu .card')) {
    card.addEventListener('pointermove', (e) => {
      if (reducedMotion.matches) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const max = card.classList.contains('wide') ? 4 : 10; // degrees
      card.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  }
}
