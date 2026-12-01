import { initCopyEmail } from './copy-email';
import { initCursor } from './cursor';
import { initNav } from './nav';
import { initSearch } from './search';
import { initTheme } from './theme';
import { initProjects } from './projects';
import { initTilt } from './tilt';
import { initTyping } from './typing';

// The sphere copies the skill buttons, so the search must start first.
initSearch();
initTheme();
initNav();
initCopyEmail();
initTilt();
initProjects();
initTyping();
initCursor();

// Three.js is large, so it loads separately and never delays the resume itself.
import('./sphere')
  .then(({ initSphere }) => initSphere())
  .catch((error: unknown) => console.warn('3D skill sphere unavailable:', error));
