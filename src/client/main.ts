import { initCopyEmail } from './copy-email';
import { initNav } from './nav';
import { initSearch } from './search';
import { initTheme } from './theme';
import { initTilt } from './tilt';

// The sphere copies the skill buttons, so the search must start first.
initSearch();
initTheme();
initNav();
initCopyEmail();
initTilt();

// Three.js is large, so it loads separately and never delays the resume itself.
import('./sphere')
  .then(({ initSphere }) => initSphere())
  .catch((error: unknown) => console.warn('3D skill sphere unavailable:', error));
