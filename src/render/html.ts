/** Markup that is safe to insert as it is. */
export class Html {
  readonly value: string;

  constructor(value: string) {
    this.value = value;
  }
}

type Part = string | Html | Html[];

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function toMarkup(part: Part): string {
  if (Array.isArray(part)) return part.map(toMarkup).join('\n');
  if (part instanceof Html) return part.value;
  return part.replace(/[&<>"]/g, (c) => ENTITIES[c]);
}

/** Template tag that escapes plain text, so content such as "R&D" displays correctly. */
export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  return new Html(strings.reduce((out, s, i) => out + toMarkup(parts[i - 1]) + s));
}
