# resume

Resume site built with TypeScript, Three.js and Vite, hosted on GitHub Pages.

## Develop

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev      # local server with live reload
npm run build    # type-check and build into dist/
npm run preview  # serve the built site
```

## Update the resume

Edit `src/content/resume.ts`. The build turns it into the page's HTML, and the type
check reports missing or misspelled fields.

## Layout

| Path | Contents |
|---|---|
| `src/content/` | Resume text and its types |
| `src/render/` | Turns the content into HTML at build time |
| `src/client/` | Browser features: search, menu, project filters, typing line, theme, email copy, card effects, 3D sphere |
| `src/styles.css` | Styles |
| `index.html` | Page shell |
| `public/` | Files copied as they are, including your photo, `profile.jpg` |

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it.
In the repository settings, **Pages → Source** must be **GitHub Actions**.

## Security checks

| Check | Tool | When | If it finds a problem |
|---|---|---|---|
| Code analysis | CodeQL (repository settings) | Pushes and pull requests | Alert in the Security tab |
| Secrets in git history | Gitleaks | Pull requests, pushes, weekly | Blocks deployment |
| Vulnerable packages | `npm audit` | Pull requests, pushes, weekly | Blocks deployment on high or critical |
| New dependencies | Dependency review | Pull requests | Fails the check on high or critical |
| Workflow weaknesses | zizmor | Pull requests, pushes, weekly | Blocks deployment |
| Published website | OWASP ZAP baseline | After deployment | Report attached to the run |
| Updates | Dependabot | Weekly | Pull request |

Actions are pinned to commit hashes; Dependabot keeps them current.

