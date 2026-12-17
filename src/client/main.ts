import { initCopyEmail } from './copy-email';
import { initCursor } from './cursor';
import { initFlip } from './flip';
import { initNav } from './nav';
import { initPipeline } from './pipeline';
import { initSearch } from './search';
import { initTheme } from './theme';
import { initProjects } from './projects';
import { initResume } from './resume';
import { initTilt } from './tilt';
import { initTyping } from './typing';

// The search keeps a copy of each duty's markup, so the flip cards must be built first.
// The sphere copies the skill buttons, so the search must start before it.
initFlip();
initSearch();
initTheme();
initNav();
initPipeline();
initResume();
initCopyEmail();
initTilt();
initProjects();
initTyping();
initCursor();

// Three.js is large, so it loads separately and never delays the resume itself.
import('./sphere')
  .then(({ initSphere }) => initSphere())
  .catch((error: unknown) => console.warn('3D skill sphere unavailable:', error));
