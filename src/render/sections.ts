// One function for each section of the page.
import type { Job, Resume, Skill } from '../content/types.ts';
import { html, type Html } from './html.ts';

const SECTIONS = ['About', 'Expertise', 'Experience', 'Projects', 'Skills', 'Certifications', 'Contact'];

const chips = (items: string[], extraClass = ''): Html =>
  html`<ul class="chips${extraClass}">${items.map((item) => html`<li>${item}</li>`)}</ul>`;

const section = (id: string, heading: string, body: Html): Html => html`<section id="${id}">
<h2>${heading}</h2>
${body}
</section>`;

export const nav = (): Html => html`<nav aria-label="Page sections">
<div class="wrap">
<div class="links">
${SECTIONS.map((name) => html`<a href="#${name.toLowerCase()}">${name}</a>`)}
</div>
<button type="button" id="theme" aria-label="Switch light or dark theme">Theme</button>
</div>
</nav>`;

export const header = ({ name, role, location, intro }: Resume['profile']): Html => html`<header>
<div class="wrap">
<h1>${name}</h1>
<p class="role">${role}</p>
<p class="place">${location}</p>
<p class="intro">${intro}</p>
<div class="sphere-box" id="sphere-box" hidden>
<div class="sphere" id="sphere" aria-hidden="true"></div>
<p>Drag to rotate · click a skill to see where it was used</p>
</div>
</div>
</header>`;

export const about = ({ about: paragraphs, stats }: Resume): Html =>
  section('about', 'About', html`<div class="card">
${paragraphs.map((text) => html`<p>${text}</p>`)}
</div>
<div class="stats">
${stats.map((s) => html`<div class="card"><strong>${s.value}</strong><span>${s.label}</span></div>`)}
</div>`);

export const expertise = (items: Resume['expertise']): Html =>
  section('expertise', 'Expertise', html`<div class="expertise">
${items.map((item) => html`<div class="card">
<h3>${item.title}</h3>
<p>${item.summary}</p>
</div>`)}
</div>`);

const job = (j: Job): Html => html`<details class="job card"${j.open ? html` open` : ''}>
<summary>
<h3>${j.title}</h3>
<span class="org">${j.organisation}</span>
<span class="when">${j.period}</span>
</summary>
<div class="body">
<ul class="duties">
${j.duties.map((d) => html`<li><strong>${d.label}:</strong> ${d.text}</li>`)}
</ul>
<p class="env-label">Environment</p>
${chips(j.environment, ' env')}
</div>
</details>`;

export const experience = (jobs: Job[]): Html =>
  section('experience', 'Professional Experience', html`<div class="toolbar" id="toolbar" hidden>
<input type="search" id="search" placeholder="Search experience, e.g. Terraform" aria-label="Search experience">
<button type="button" id="toggle-all">Expand all</button>
</div>
<p class="status" id="status" role="status"></p>
<div class="timeline">
${jobs.map(job)}
</div>`);

export const projects = (items: Resume['projects']): Html =>
  section('projects', 'Projects', html`<div class="projects">
${items.map((p) => html`<article class="card">
<h3>${p.title}</h3>
<p class="where">${p.context}</p>
<p>${p.summary}</p>
${chips(p.tags)}
</article>`)}
</div>`);

const skill = (s: Skill): Html =>
  typeof s === 'string' ? html`<li>${s}</li>` : html`<li data-q="${s.search}">${s.name}</li>`;

export const skills = (groups: Resume['skills']): Html =>
  section('skills', 'Technical Skills', html`<p class="hint" id="skill-hint" hidden>Select an outlined skill to see where it was used.</p>
<div class="skills">
${groups.map((g) => html`<div class="card${g.wide ? ' wide' : ''}">
<h3>${g.title}</h3>
<ul class="chips">${g.items.map(skill)}</ul>
</div>`)}
</div>`);

export const certifications = (items: Resume['certifications']): Html =>
  section('certifications', 'Certifications', html`${items.map((c) => html`<div class="card">
<h3>${c.title}</h3>
<p>${c.detail}</p>
</div>`)}`);

export const education = (items: Resume['education']): Html =>
  section('education', 'Education', html`<div class="edu">
${items.map((e) => html`<div class="card">
<h3>${e.degree}</h3>
<p>${e.school}<br>${e.dates}</p>
</div>`)}
</div>`);

export const contact = ({ heading, blurb, email, linkedIn }: Resume['contact']): Html => {
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`;
  return section('contact', 'Contact', html`<div class="card contact">
<div>
<h3>${heading}</h3>
<p>${blurb}</p>
<p><a href="mailto:${email}">${email}</a></p>
</div>
<div class="contact-links">
<a class="primary" href="${linkedIn}" target="_blank" rel="noopener">Message on LinkedIn</a>
<a href="${gmail}" target="_blank" rel="noopener">Send Mail</a>
<button type="button" id="copy-email" data-email="${email}" hidden>Copy Email</button>
</div>
</div>`);
};
