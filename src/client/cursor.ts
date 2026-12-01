// A dot at the pointer and a ring that trails behind it. The normal cursor stays visible.

const FOLLOW = 0.18; // share of the remaining distance the ring covers in each 60 Hz frame
const CLICKABLE = 'a, button, summary';
const TEXT_FIELD = 'input, textarea';

export function initCursor(): void {
  // Only for a mouse or trackpad, and not for visitors who prefer less motion.
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  for (const el of [dot, ring]) el.setAttribute('aria-hidden', 'true');
  document.body.append(dot, ring);

  const target = { x: 0, y: 0 };
  const trail = { x: 0, y: 0 };
  let visible = false;
  let frame = 0;
  let last = 0;

  const place = (el: HTMLElement, x: number, y: number): void => {
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  };

  const set = (name: string, on: boolean): void => {
    for (const el of [dot, ring]) el.classList.toggle(name, on);
  };

  const hide = (): void => {
    visible = false;
    set('visible', false);
  };

  // Moves the ring toward the pointer, and stops once it has arrived.
  function follow(now: number): void {
    const share = 1 - Math.pow(1 - FOLLOW, Math.min(now - last, 100) / (1000 / 60));
    last = now;
    trail.x += (target.x - trail.x) * share;
    trail.y += (target.y - trail.y) * share;
    const arrived = Math.hypot(target.x - trail.x, target.y - trail.y) < 0.2;
    if (arrived) Object.assign(trail, target);
    place(ring, trail.x, trail.y);
    frame = arrived ? 0 : requestAnimationFrame(follow);
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !mouse.matches || reducedMotion.matches) return hide();
    target.x = e.clientX;
    target.y = e.clientY;
    place(dot, target.x, target.y);
    if (!visible) {
      // Appear at the pointer instead of flying in from the last position.
      Object.assign(trail, target);
      place(ring, trail.x, trail.y);
      visible = true;
      set('visible', true);
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(follow);
    }
  });

  document.addEventListener('pointerover', (e) => {
    const el = e.target as Element;
    set('over-link', !!el.closest(CLICKABLE));
    set('over-text', !!el.closest(TEXT_FIELD));
  });
  document.addEventListener('pointerdown', () => set('pressed', true));
  for (const type of ['pointerup', 'pointercancel'] as const) {
    document.addEventListener(type, () => set('pressed', false));
  }
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  reducedMotion.addEventListener('change', hide);
}
