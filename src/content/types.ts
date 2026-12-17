import type { IconName } from '../render/icons.ts';

export interface Job {
  title: string;
  organisation: string;
  period: string;
  /** Show the details without a click. */
  open?: boolean;
  duties: { label: string; text: string }[];
  environment: string[];
}

/**
 * A skill name, or a name with its own search terms for the experience section.
 * Separate alternative terms with "|", for example "Bash|Shell".
 */
export type Skill = string | { name: string; search: string };

export interface Resume {
  meta: { title: string; description: string };
  /** In "role", separate parts with "|". The first is the title; the rest become tags. */
  /**
   * "watermark" is the large faint word behind the top section.
   * "photo" names a square image in public/; leave it out to show no photo.
   */
  /** "resume" names a PDF in public/ that visitors can download. */
  profile: { name: string; role: string; location: string; intro: string; watermark: string; photo?: string; resume?: string };
  about: string[];
  /** "short" is the brief label used in the top section; the rest use "label". */
  stats: { value: string; label: string; short?: string; icon: IconName }[];
  /** Separate the tools in "summary" with commas; each one is shown as a tag. */
  expertise: { title: string; summary: string; icon: IconName }[];
  jobs: Job[];
  /** The stages of a secure delivery pipeline, and the checks this site runs on itself. */
  pipeline: {
    intro: string;
    stages: { name: string; tools: string[]; detail: string }[];
    site: { text: string; checks: string[]; repo: string };
  };
  /** Projects with the same "category" share a filter button. */
  projects: { title: string; context: string; summary: string; tags: string[]; category: string; icon: IconName }[];
  /** A "wide" group spans the whole row. */
  skills: { title: string; wide?: boolean; icon: IconName; items: Skill[] }[];
  certifications: { title: string; detail: string }[];
  education: { degree: string; school: string; dates: string }[];
  contact: { heading: string; blurb: string; email: string; linkedIn: string };
  footer: string;
}
