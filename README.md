# resume

Personal resume site built with **TypeScript**, **Three.js** and **Vite**, and hosted on **GitHub Pages**.

The resume text lives in TypeScript. The build turns it into static HTML, so the published
page can be read by search engines, screen readers and browsers with JavaScript turned off.

## Features

- Rotating 3D skill sphere; selecting a skill shows where it was used
- Search across work experience, and filters for projects
- Light and dark themes
- Layouts for desktop and mobile, and a print view of the resume
- Cursor effect for mouse and trackpad users
- Reduced motion for visitors who ask for it
- Security checks in GitHub Actions that run before each deployment

## Quick start

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev      # local server with live reload
```

Open the address that `npm run dev` prints.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local server with live reload |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Checks types, then builds the site into `dist/` |
| `npm run preview` | Serves the built site from `dist/` |

## Project structure

```text
.
├── .github/
│   ├── workflows/
│   │   ├── deploy.yml        # Check, build, deploy and scan the site
│   │   └── security.yml      # Security checks
│   └── dependabot.yml        # Dependency update pull requests
├── public/                   # Copied to the site unchanged
│   ├── profile.jpg           # Profile photo
│   ├── favicon-32.png
│   ├── favicon-192.png
│   ├── apple-touch-icon.png
│   └── images.jpeg
├── src/
│   ├── content/              # What the page says
│   │   ├── resume.ts         # All resume text
│   │   └── types.ts          # Allowed fields for that text
│   ├── render/               # Build time: content to HTML
│   │   ├── page.ts           # Assembles the head and body
│   │   ├── sections.ts       # One function for each page section
│   │   ├── html.ts           # HTML templates with automatic escaping
│   │   ├── icons.ts          # Icons used on the page
│   │   └── theme-init.ts     # Applies the saved theme before first paint
│   ├── client/               # Runs in the visitor's browser
│   │   ├── main.ts           # Entry point
│   │   ├── search.ts         # Experience search, skill filters, printing
│   │   ├── sphere.ts         # 3D skill sphere (Three.js)
│   │   ├── nav.ts            # Menu and current-section highlight
│   │   ├── projects.ts       # Project filters
│   │   ├── typing.ts         # Typing line at the top of the page
│   │   ├── theme.ts          # Light and dark switch
│   │   ├── tilt.ts           # Card tilt and light effect
│   │   ├── cursor.ts         # Dot and ring that follow the mouse
│   │   ├── copy-email.ts     # Copy email button
│   │   └── dom.ts            # Shared page helpers
│   └── styles.css            # Colors, layout, mobile and print styles
├── index.html                # Page shell with placeholders
├── vite.config.ts            # Build settings and the page-filling plugin
├── tsconfig.json             # TypeScript settings
├── package.json              # Scripts and dependencies
├── package-lock.json         # Exact dependency versions
└── SECURITY.md               # Security policy
```

## How the build works

```mermaid
flowchart LR
    content["src/content/resume.ts<br/>resume text"] --> render["src/render/<br/>creates HTML"]
    shell["index.html<br/>page shell"] --> vite["Vite build<br/>vite.config.ts"]
    render --> vite
    client["src/client/<br/>browser features"] --> vite
    styles["src/styles.css"] --> vite
    public["public/<br/>images and icons"] --> vite
    vite --> dist["dist/<br/>static site"]
```

1. `vite.config.ts` calls the functions in `src/render/` with the content from `resume.ts`.
2. The result replaces the `<!--head-->` and `<!--body-->` placeholders in `index.html`.
3. Vite compiles the TypeScript, bundles the styles and fonts, and writes everything to `dist/`.
4. In the browser, `src/client/main.ts` adds the interactive features. Three.js loads
   separately, so it does not delay the resume text.

File paths in the built site are relative (`base: './'`), so it works under any repository
name or domain.

## CI/CD workflow

A push to `main`, or a manual run, starts `deploy.yml`:

```mermaid
flowchart TD
    start(["Push to main or manual run"]) --> secrets["Secret scan<br/>Gitleaks"]
    start --> audit["Dependency audit<br/>npm audit"]
    start --> workflows["Workflow scan<br/>zizmor"]
    secrets --> gate{"All checks pass?"}
    audit --> gate
    workflows --> gate
    gate -- No --> stop(["Stop: nothing is published"])
    gate -- Yes --> build["Build<br/>npm ci, npm run build"]
    build --> deploy["Deploy to GitHub Pages"]
    deploy --> zap["Website scan<br/>OWASP ZAP"]
```

| Workflow | Starts on | Jobs |
|---|---|---|
| `deploy.yml` | Push to `main`, manual run | Security checks → build → deploy → ZAP scan |
| `security.yml` | Pull request to `main`, weekly (Mondays 06:23 UTC), manual run, and from `deploy.yml` | Secret scan, dependency audit, workflow scan, and dependency review (pull requests only) |

If a check fails, the site that is already published stays online.

## Security checks

| Check | Tool | When | If it finds a problem |
|---|---|---|---|
| Code analysis | CodeQL (enabled in repository settings) | Pushes and pull requests | Alert in the Security tab |
| Secrets in git history | Gitleaks | Pull requests, pushes, weekly | Blocks deployment |
| Vulnerable packages | `npm audit` | Pull requests, pushes, weekly | Blocks deployment on high or critical |
| New dependencies | Dependency review | Pull requests | Fails the check on high or critical |
| Workflow weaknesses | zizmor | Pull requests, pushes, weekly | Blocks deployment |
| Published website | OWASP ZAP baseline | After deployment | Reports only; download `zap-report` from the run |
| Updates | Dependabot | Weekly, 7 days after a release | Opens a pull request |

Workflow hardening:

- Actions are pinned to commit hashes, and Dependabot proposes updates to them.
- Each job requests only the permissions it needs.
- Packages are installed with `npm ci --ignore-scripts`.

To stop a pull request with failing checks from being merged, add a branch protection rule
for `main` that requires them.

## Update the resume

Edit `src/content/resume.ts`. The type check reports missing or misspelled fields.

| To change | Edit |
|---|---|
| Name, title, introduction | `profile` |
| Work experience | `jobs` |
| Projects and their filter buttons | `projects` (`category` sets the filter) |
| Skills | `skills` |
| Certifications and education | `certifications`, `education` |
| Contact details | `contact` |

- **Photo:** replace `public/profile.jpg` with another square image.
- **Skill search terms:** use `{ name: 'Bash/Shell', search: 'Bash|Shell' }` when a skill
  appears under more than one name.
- **Hero tags:** separate the parts of `profile.role` with `|`. The first part is the job
  title and the rest appear in the typing line.

## Publish changes

1. Check the site locally with `npm run build` and `npm run preview`.
2. Commit the changes.
3. Push to `main`, or open a pull request and merge it.
4. Follow the run in the repository's **Actions** tab.

In the repository settings, **Pages → Source** must be **GitHub Actions**.

## Troubleshooting

| Problem | What to check |
|---|---|
| The site did not update | Open the failed job in the **Actions** tab, then refresh the page without cache |
| A custom domain does not load | The DNS record, and **Settings → Pages → Custom domain** |
| **Copy Email** button is missing | The page must be opened over HTTPS |
| Opening `index.html` directly shows an empty page | Use `npm run dev` or `npm run preview` |

## Resume PDF

The **Download resume** button serves `public/Sri-Ram-Cherukuri-Resume.pdf`. It is a saved copy of the page's print view, so it does not update by itself. After you change the resume text, create it again:

```bash
npm run build
npx vite preview --port 4173 &
# print the page to PDF with Chrome
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer \
  --print-to-pdf=public/Sri-Ram-Cherukuri-Resume.pdf http://localhost:4173/
```

Stop the preview server afterwards, then commit the new PDF.
