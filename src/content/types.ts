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
  profile: { name: string; role: string; location: string; intro: string };
  about: string[];
  stats: { value: string; label: string }[];
  expertise: { title: string; summary: string }[];
  jobs: Job[];
  projects: { title: string; context: string; summary: string; tags: string[] }[];
  /** A "wide" group spans the whole row. */
  skills: { title: string; wide?: boolean; items: Skill[] }[];
  certifications: { title: string; detail: string }[];
  education: { degree: string; school: string; dates: string }[];
  contact: { heading: string; blurb: string; email: string; linkedIn: string };
  footer: string;
}
