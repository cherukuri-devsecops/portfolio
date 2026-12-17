import { all } from './dom';

/**
 * Turns each duty under Work experience into a flip card: the heading is on the
 * front, and a click flips it to the details. Without JavaScript the full text shows.
 */
export function initFlip(): void {
  for (const list of all('.job ul.duties')) {
    list.classList.add('flips');

    for (const li of all('li', list)) {
      const heading = li.querySelector('strong')?.textContent?.replace(/:$/, '') ?? '';
      li.innerHTML = `<button type="button" class="flip" aria-expanded="false"><span class="flip-inner">
<span class="face front"><strong>${escape(heading)}</strong></span>
<span class="face back">${li.innerHTML}</span>
</span></button>`;
    }

    // One listener for the list, because search rewrites the contents of each item.
    list.addEventListener('click', (e) => {
      const card = (e.target as Element).closest('.flip');
      if (card) card.setAttribute('aria-expanded', String(card.getAttribute('aria-expanded') !== 'true'));
    });
  }
}

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
