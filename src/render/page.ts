// Builds the page markup from the resume content. This runs at build time.
import type { Resume } from '../content/types.ts';
import { html, Html } from './html.ts';
import * as sections from './sections.ts';
import { applySavedTheme } from './theme-init.ts';

export function renderHead({ meta }: Resume): string {
  return html`<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<script>${new Html(`(${applySavedTheme.toString()})();`)}</script>`.value;
}

export function renderBody(resume: Resume): string {
  return html`<a class="skip" href="#main">Skip to content</a>
${sections.nav(resume.profile)}
${sections.header(resume)}
<main class="wrap" id="main">
${sections.about(resume)}
${sections.expertise(resume.expertise)}
${sections.pipeline(resume.pipeline)}
${sections.experience(resume.jobs)}
${sections.projects(resume.projects)}
${sections.skills(resume.skills)}
${sections.certifications(resume.certifications)}
${sections.education(resume.education)}
${sections.contact(resume.contact)}
</main>
<footer>
<div class="wrap">${resume.footer}</div>
</footer>
${sections.contactShortcut()}
${sections.resumeDialog(resume)}`.value;
}
