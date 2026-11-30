import { defineConfig, type Plugin } from 'vite';
import { resume } from './src/content/resume.ts';
import { renderBody, renderHead } from './src/render/page.ts';

// Writes the resume into index.html at build time, so the published page holds
// real text that search engines and screen readers can read without JavaScript.
// The dev server restarts by itself when the content or the markup changes.
function resumePage(): Plugin {
  const fill = (page: string, placeholder: string, markup: string): string => {
    if (!page.includes(placeholder)) throw new Error(`index.html is missing ${placeholder}`);
    return page.replace(placeholder, () => markup);
  };

  return {
    name: 'resume-page',
    transformIndexHtml: {
      order: 'pre',
      handler: (page) => fill(fill(page, '<!--head-->', renderHead(resume)), '<!--body-->', renderBody(resume)),
    },
  };
}

export default defineConfig({
  // Relative file paths, so the site works under any repository name or domain.
  base: './',
  plugins: [resumePage()],
  build: {
    // Browsers with native light-dark(), so the theme switch is not rewritten.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    // The Three.js chunk is large but loads after the page, so allow for its size.
    chunkSizeWarningLimit: 600,
  },
});
