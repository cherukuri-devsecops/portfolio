import { all } from './dom';

/** Each pipeline stage shows its details when selected. Without JavaScript they all show. */
export function initPipeline(): void {
  for (const head of all<HTMLButtonElement>('.stage-head')) {
    head.setAttribute('aria-expanded', 'false');
    head.addEventListener('click', () => {
      head.setAttribute('aria-expanded', String(head.getAttribute('aria-expanded') !== 'true'));
    });
  }
}
