import { all, byId } from './dom';

// "a|b" matches either term at the start of a word, so "RDS" does not match "standards".
function pattern(query: string): RegExp | null {
  const terms = query
    .split('|')
    .map((t) => t.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean);
  return terms.length ? new RegExp(`(^|[^a-z0-9])(${terms.join('|')})`, 'gi') : null;
}

function matches(el: Element, re: RegExp): boolean {
  re.lastIndex = 0;
  return re.test(el.textContent ?? '');
}

function highlight(el: Element, re: RegExp): void {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const text = node.data;
    const parts = document.createDocumentFragment();
    let last = 0;
    let match: RegExpExecArray | null;
    re.lastIndex = 0;
    while ((match = re.exec(text))) {
      const start = match.index + match[1].length;
      const mark = document.createElement('mark');
      mark.textContent = match[2];
      parts.append(text.slice(last, start), mark);
      last = start + match[2].length;
    }
    if (last) {
      parts.append(text.slice(last));
      node.replaceWith(parts);
    }
  }
}

/** Experience search, skill filter buttons and full-resume printing. */
export function initSearch(): void {
  const jobs = all<HTMLDetailsElement>('.job');
  const search = byId<HTMLInputElement>('search');
  const status = byId('status');
  const toggleAll = byId<HTMLButtonElement>('toggle-all');
  const chipButtons: HTMLButtonElement[] = [];
  let openBeforeSearch: boolean[] | null = null;

  // Keep each line's original markup so highlights can be removed.
  const lines = all('.job .duties li, .job .env li');
  const originals = new Map(lines.map((li) => [li, li.innerHTML]));

  function updateToggle(): void {
    const allOpen = jobs.every((job) => job.hidden || job.open);
    toggleAll.textContent = allOpen ? 'Collapse all' : 'Expand all';
  }

  function filter(query: string, label: string): void {
    const re = pattern(query);
    for (const li of lines) {
      li.innerHTML = originals.get(li)!;
      li.hidden = false;
    }

    if (!re) {
      jobs.forEach((job, i) => {
        job.hidden = false;
        if (openBeforeSearch) job.open = openBeforeSearch[i];
      });
      openBeforeSearch = null;
      status.textContent = '';
      updateToggle();
      return;
    }

    openBeforeSearch ??= jobs.map((job) => job.open);

    let found = 0;
    for (const job of jobs) {
      const duties = all('.duties li', job);
      const hits = [...duties, ...all('.env li', job)].filter((li) => matches(li, re));
      for (const li of duties) li.hidden = !hits.includes(li);
      for (const li of hits) {
        highlight(li, re);
        li.querySelector('.flip')?.setAttribute('aria-expanded', 'true'); // show the match
      }
      job.hidden = !hits.length;
      job.open = hits.length > 0;
      if (hits.length) found++;
    }

    status.textContent = found
      ? `"${label}" appears in ${found}${found === 1 ? ' role.' : ' roles.'}`
      : `No roles mention "${label}".`;
    updateToggle();
  }

  function pressChip(active: HTMLButtonElement | null): void {
    for (const b of chipButtons) b.setAttribute('aria-pressed', String(b === active));
  }

  // Turn skills that appear in the experience section into filter buttons.
  for (const li of all('#skills .chips li')) {
    const label = li.textContent ?? '';
    const query = li.dataset.q || label;
    const re = pattern(query);
    if (!re || !lines.some((line) => matches(line, re))) continue;

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const wasActive = button.getAttribute('aria-pressed') === 'true';
      pressChip(wasActive ? null : button);
      search.value = wasActive ? '' : label;
      filter(wasActive ? '' : query, label);
      if (!wasActive) byId('experience').scrollIntoView();
    });
    li.textContent = '';
    li.className = 'clickable';
    li.append(button);
    chipButtons.push(button);
  }

  search.addEventListener('input', () => {
    pressChip(null);
    filter(search.value.trim(), search.value.trim());
  });

  toggleAll.addEventListener('click', () => {
    const open = toggleAll.textContent === 'Expand all';
    for (const job of jobs) job.open = open;
    updateToggle();
  });
  for (const job of jobs) job.addEventListener('toggle', updateToggle);

  byId('toolbar').hidden = false;
  byId('skill-hint').hidden = false;

  // Always print the full resume, then restore the on-screen view.
  let beforePrint: { query: string; open: boolean[]; chip: HTMLButtonElement | undefined } | null = null;
  window.addEventListener('beforeprint', () => {
    beforePrint = {
      query: search.value,
      open: jobs.map((job) => job.open),
      chip: chipButtons.find((b) => b.getAttribute('aria-pressed') === 'true'),
    };
    pressChip(null);
    search.value = '';
    filter('', '');
    for (const job of jobs) job.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (!beforePrint) return;
    const saved = beforePrint;
    beforePrint = null;
    jobs.forEach((job, i) => (job.open = saved.open[i]));
    if (saved.chip) {
      saved.chip.click();
    } else if (saved.query) {
      search.value = saved.query;
      filter(saved.query.trim(), saved.query.trim());
    }
  });
}
