// One function for each section of the page.
import type { Job, Resume, Skill } from '../content/types.ts';
import { html, type Html } from './html.ts';
import { icon, type IconName } from './icons.ts';

const SECTIONS = ['About', 'Expertise', 'Pipeline', 'Experience', 'Projects', 'Skills', 'Certifications', 'Contact'];

const chips = (items: string[], extraClass = ''): Html =>
  html`<ul class="chips${extraClass}">${items.map((item) => html`<li>${item}</li>`)}</ul>`;

const tile = (name: IconName): Html => html`<span class="icon">${icon(name)}</span>`;

interface Heading {
  id: string;
  title: string;
  centred?: boolean;
  /** Shade the whole width, to separate the section from its neighbours. */
  band?: boolean;
}

const section = ({ id, title, centred, band }: Heading, body: Html): Html =>
  html`<section id="${id}"${band ? html` class="band"` : ''}>
<div class="section-head${centred ? ' centred' : ''}">
<h2>${title}</h2>
</div>
${body}
</section>`;

/** A Gmail draft addressed to the owner, so visitors can ask for a copy of the resume. */
const resumeRequest = (email: string): string => {
  const subject = 'Resume request';
  const body = 'Hello,\n\nPlease send me your resume.\n\nName:\nCompany:\nRole or opportunity:\n\nThank you';
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

const initials = (name: string): string => name.split(/\s+/).map((word) => word[0]).join('');

/** The first part of the role is the job title; the rest are specialities. */
const roleParts = (role: string): string[] => role.split('|').map((part) => part.trim());

export const nav = ({ name, role }: Resume['profile']): Html => html`<nav aria-label="Page sections">
<div class="bar">
<a class="brand" href="#top" aria-label="Back to top">
<span class="mark">${initials(name)}</span>
<span class="who"><strong>${name}</strong><small>${roleParts(role)[0]}</small></span>
</a>
<div class="links" id="menu-links">
${SECTIONS.map((label) => html`<a href="#${label.toLowerCase()}">${label}</a>`)}
</div>
<button type="button" class="round" id="theme" aria-label="Switch light or dark theme" title="Switch theme">${icon('contrast')}</button>
<button type="button" class="round" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="menu-links">
<span class="when-closed">${icon('menu')}</span><span class="when-open">${icon('close')}</span>
</button>
</div>
</nav>`;

export const header = ({ profile, stats, contact: { email, linkedIn } }: Resume): Html => {
  const { name, role, location, intro, watermark, photo, resume } = profile;
  const [title, ...specialities] = roleParts(role);
  return html`<header id="top">
<div class="watermark" aria-hidden="true" data-word="${watermark}"></div>
<div class="wrap">
<div class="hero">
<p class="place">${location}</p>
<div class="identity">
${photo ? html`<img class="photo" src="/${photo}" alt="Portrait of ${name}" width="640" height="640" fetchpriority="high">` : ''}
<div>
<h1>${name}</h1>
<p class="role">${title}</p>
</div>
</div>
<p class="intro">${intro}</p>
<p class="print-contact">${email} · ${linkedIn}</p>
<dl class="highlights">
${stats.flatMap((s) => (s.short ? [html`<div><dt>${s.value}</dt><dd>${s.short}</dd></div>`] : []))}
</dl>
<div class="terminal" id="terminal" aria-hidden="true" hidden><span class="prompt">&gt;</span><span id="typed"></span><span class="caret"></span></div>
<ul class="tags" id="tags">${specialities.map((tag) => html`<li>${tag}</li>`)}</ul>
<div class="actions">
<a class="button primary" href="#experience">View experience ${icon('arrow')}</a>
${resume ? html`<a class="button" href="${resume}" data-resume>Resume</a>` : ''}
<a class="button" href="#contact">Get in touch</a>
</div>
</div>
<div class="sphere-box" id="sphere-box" hidden>
<div class="orbit">
<div class="sphere" id="sphere" aria-hidden="true"></div>
</div>
<p>Drag to rotate · click a skill to see where it was used</p>
</div>
</div>
</header>`;
};

export const about = ({ about: paragraphs, stats, contact: { linkedIn } }: Resume): Html =>
  section({ id: 'about', title: 'About me.' }, html`<div class="about">
<div class="card story">
${paragraphs.map((text) => html`<p>${text}</p>`)}
<div class="actions">
<a class="button solid" href="#contact">Get in touch ${icon('arrow')}</a>
<a class="button outline" href="${linkedIn}" target="_blank" rel="noopener">LinkedIn</a>
</div>
</div>
<div class="stats">
${stats.map((s) => html`<div class="card">${tile(s.icon)}<strong>${s.value}</strong><span>${s.label}</span></div>`)}
</div>
</div>`);

export const expertise = (items: Resume['expertise']): Html =>
  section({ id: 'expertise', title: 'Expertise.', band: true }, html`<div class="expertise">
${items.map((item) => html`<div class="card">
${tile(item.icon)}
<h3>${item.title}</h3>
${chips(item.summary.split(',').map((tool) => tool.trim()))}
</div>`)}
</div>`);

export const pipeline = ({ intro, stages }: Resume['pipeline']): Html =>
  section({ id: 'pipeline', title: 'Secure pipeline.', centred: true }, html`<p class="lead">${intro}</p>
<ol class="stages" id="stages">
${stages.map((s, i) => html`<li class="stage card">
<button type="button" class="stage-head" aria-expanded="true"><span class="num">${String(i + 1)}</span><h3>${s.name}</h3></button>
${chips(s.tools)}
<p class="stage-detail">${s.detail}</p>
</li>`)}
</ol>`);

const job = (j: Job): Html => {
  const [dates, ...place] = j.period.split(' · ');
  return html`<details class="job card"${j.open ? html` open` : ''}>
<summary>
<span class="meta">
<span class="when">${icon('calendar')} ${dates}</span>
${place.length ? html`<span class="where-badge">${icon('pin')} ${place.join(' · ')}</span>` : ''}
</span>
<h3>${j.title}</h3>
<span class="org">${icon('building')} ${j.organisation}</span>
</summary>
<div class="body">
<ul class="duties">
${j.duties.map((d) => html`<li><strong>${d.label}:</strong> ${d.text}</li>`)}
</ul>
<p class="env-label">Environment</p>
${chips(j.environment, ' env')}
</div>
</details>`;
};

export const experience = (jobs: Job[]): Html =>
  section({ id: 'experience', title: 'Work experience.', centred: true }, html`<div class="journey">
<div class="toolbar" id="toolbar" hidden>
<input type="search" id="search" placeholder="Search experience, e.g. Terraform" aria-label="Search experience">
<button type="button" id="toggle-all">Expand all</button>
</div>
<p class="status" id="status" role="status"></p>
<div class="timeline">
${jobs.map(job)}
</div>
</div>`);

export const projects = (items: Resume['projects']): Html => {
  const categories = [...new Set(items.map((p) => p.category))];
  const filter = (value: string, label: string, count: number): Html =>
    html`<button type="button" data-category="${value}" aria-pressed="${String(!value)}">${label} <small>${String(count)}</small></button>`;

  return section({ id: 'projects', title: 'What I build.', centred: true, band: true }, html`<p class="lead"><strong>${String(items.length)}</strong> ${items.length === 1 ? 'area' : 'areas'} I own end to end.</p>
<div class="filters" id="filters" role="group" aria-label="Filter projects" hidden>
${filter('', 'All projects', items.length)}
${categories.map((c) => filter(c, c, items.filter((p) => p.category === c).length))}
</div>
<div class="projects">
${items.map((p) => html`<article class="card" data-category="${p.category}">
<div class="card-top">${tile(p.icon)}<span class="badge">${p.category}</span></div>
<h3>${p.title}</h3>
<p class="where">${p.context}</p>
<p>${p.summary}</p>
${chips(p.tags)}
</article>`)}
</div>`);
};

const skill = (s: Skill): Html =>
  typeof s === 'string' ? html`<li>${s}</li>` : html`<li data-q="${s.search}">${s.name}</li>`;

export const skills = (groups: Resume['skills']): Html =>
  section({ id: 'skills', title: 'Technical skills.' }, html`<p class="hint" id="skill-hint" hidden>Select an outlined skill to see where it was used.</p>
<div class="skills">
${groups.map((g) => html`<div class="card${g.wide ? ' wide' : ''}">
<div class="card-title">${tile(g.icon)}<h3>${g.title}</h3></div>
<ul class="chips">${g.items.map(skill)}</ul>
</div>`)}
</div>`);

export const certifications = (items: Resume['certifications']): Html =>
  section({ id: 'certifications', title: 'Certifications.', centred: true, band: true }, html`<div class="certs">
${items.map((c) => html`<div class="card">
${tile('award')}
<h3>${c.title}</h3>
<p>${c.detail}</p>
</div>`)}
</div>`);

export const education = (items: Resume['education']): Html =>
  section({ id: 'education', title: 'Education.', centred: true }, html`<div class="edu">
${items.map((e) => html`<div class="card">
${tile('education')}
<h3>${e.degree}</h3>
<p>${e.school}<br>${e.dates}</p>
</div>`)}
</div>`);

export const contact = ({ heading, blurb, email, linkedIn }: Resume['contact']): Html => {
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`;
  return section({ id: 'contact', title: 'Get in touch.', band: true }, html`<div class="card contact">
<div>
<h3>${heading}</h3>
<p>${blurb}</p>
<p><a href="mailto:${email}">${email}</a></p>
</div>
<div class="contact-links">
<a class="primary" href="${linkedIn}" target="_blank" rel="noopener">Message on LinkedIn</a>
<a href="${gmail}" target="_blank" rel="noopener">Send Mail</a>
<a href="${resumeRequest(email)}" target="_blank" rel="noopener">Request resume</a>
<button type="button" id="copy-email" data-email="${email}" hidden>Copy Email</button>
</div>
</div>`);
};

/** A pop-up preview of the whole resume, with the PDF to download. Shown by the "Resume" button. */
export const resumeDialog = ({ profile, about: summary, jobs, skills, education, certifications, contact }: Resume): Html => {
  if (!profile.resume) return html``;
  const pdf = profile.resume;
  return html`<dialog class="resume-dialog" id="resume-dialog" aria-labelledby="resume-title">
<div class="rd-head">
<div>
<h2 id="resume-title">${profile.name}</h2>
<p>${roleParts(profile.role)[0]} · ${profile.location}</p>
<p><a href="mailto:${contact.email}">${contact.email}</a></p>
</div>
<button type="button" class="rd-close" data-close autofocus aria-label="Close resume">${icon('close')}</button>
</div>
<div class="rd-body">
<h3>Professional summary</h3>
${summary.map((text) => html`<p>${text}</p>`)}
<h3>Experience</h3>
${jobs.map((j) => html`<h4>${j.title}</h4>
<p class="rd-meta">${j.organisation} · ${j.period}</p>
<ul>${j.duties.map((d) => html`<li><strong>${d.label}:</strong> ${d.text}</li>`)}</ul>`)}
<h3>Technical skills</h3>
${skills.map((g) => html`<p><strong>${g.title}:</strong> ${g.items.map((i) => (typeof i === 'string' ? i : i.name)).join(', ')}</p>`)}
<h3>Education</h3>
<ul>${education.map((e) => html`<li><strong>${e.degree}</strong>, ${e.school} (${e.dates})</li>`)}</ul>
<h3>Certifications</h3>
<ul>${certifications.map((c) => html`<li><strong>${c.title}</strong>, ${c.detail}</li>`)}</ul>
</div>
<div class="rd-foot">
<a class="button solid" href="${pdf}" download>Download PDF</a>
<a class="button outline" href="${pdf}" target="_blank" rel="noopener">Open PDF</a>
</div>
</dialog>`;
};

/** A round button in the corner that jumps to the contact section. */
export const contactShortcut = (): Html =>
  html`<a class="shortcut" href="#contact" aria-label="Contact me" title="Contact me">${icon('message')}</a>`;
