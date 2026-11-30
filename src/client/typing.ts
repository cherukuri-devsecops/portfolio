import { all, byId } from './dom';

const TYPE_MS = 65;
const ERASE_MS = 30;
const PAUSE_MS = 1600;

/**
 * Types the specialities one at a time. The full list stays in the page for screen
 * readers and printing, and is shown as tags when the visitor prefers less motion.
 */
export function initTyping(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const terminal = byId('terminal');
  const output = byId('typed');
  const tags = byId('tags');
  const words = all('li', tags).map((li) => li.textContent ?? '');
  if (!words.length) return;

  let word = 0;
  let length = 0;
  let erasing = false;
  let timer = 0;

  function step(): void {
    const text = words[word];
    length += erasing ? -1 : 1;
    output.textContent = text.slice(0, length);

    let delay = erasing ? ERASE_MS : TYPE_MS;
    if (!erasing && length === text.length) {
      erasing = true;
      delay = PAUSE_MS;
    } else if (erasing && length === 0) {
      erasing = false;
      word = (word + 1) % words.length;
    }
    timer = window.setTimeout(step, delay);
  }

  function apply(): void {
    clearTimeout(timer);
    const animate = !reducedMotion.matches;
    terminal.hidden = !animate;
    tags.classList.toggle('replaced', animate);
    if (animate) step();
  }

  reducedMotion.addEventListener('change', apply);
  apply();
}
