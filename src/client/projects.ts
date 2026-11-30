import { all, byId } from './dom';

/** Buttons that show one category of projects. */
export function initProjects(): void {
  const bar = byId('filters');
  const buttons = all<HTMLButtonElement>('button', bar);
  const cards = all('.projects .card');

  const show = (category: string): void => {
    for (const card of cards) card.hidden = !!category && card.dataset.category !== category;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.category === category));
  };

  for (const button of buttons) button.addEventListener('click', () => show(button.dataset.category ?? ''));
  bar.hidden = false;
}
