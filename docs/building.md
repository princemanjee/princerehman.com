# Building the site

## Stack

- **Astro 5**, static output (`output: 'static'`, `build.format: 'directory'`, so `/work` is built as `/work/index.html`). Config: `astro.config.mjs`.
- **TypeScript** for data modules and component props.
- **Plain CSS** with custom properties. No CSS framework. Every colour, space, radius and duration is a Prism token (`src/styles/tokens.css`); components use `var(--token)`, not literals.
- **Vitest** (jsdom) for unit tests under `src/`, and `node:test` for the resume sync script.
- Hosting is GitHub Pages; see [Deploy](deploy.md).

Node 20 or later (22 recommended).

## Repository layout

| Path | What it is |
|---|---|
| `src/pages/` | One file per route. `work/[...]` holds the case study pages; `work/projects/[slug].astro` builds a page per recent project that has no homepage; `cv/[audience].astro` builds one CV route per audience |
| `src/layouts/BaseLayout.astro` | The single page shell: head, meta and social tags, Nav, MobileNav, Footer, the Prism control panel, and the pre-paint theme bootstrap |
| `src/components/` | Glass primitives (`GlassPanel`, `GlassButton`, `GlassField`...), page parts (`PageHeader`, `Hero`, `CaseStudy`, `CaseStudyCard`, `ProjectCard`), brand (`BrandMark`, `BrandName`), and `cv/` for the Adaptive CV |
| `src/data/` | The content model; see [Content model](content-model.md) |
| `src/lib/` | CV state, rendering and archive matching; the Prism palette engine and runtime |
| `src/styles/` | `tokens.css` (Prism tokens and themes), `typography.css`, `global.css`, `cv-adaptive.css` |
| `public/` | Served as is: `CNAME`, icons, `social-card.png`, `downloads/` (PDFs), `images/` |
| `scripts/` | Resume sync, archive builder, token-usage scanner, resume PDF, deploy |
| `design-system/` | Prism, extracted as a standalone design system |
| `gateway/` | Cloudflare Worker for the CV's job-description matching (deployed separately) |

## Local development

```bash
npm install
npm run dev        # http://localhost:4321, reloads on save
```

## Build

```bash
npm run build      # runs prebuild (sync:resume), then astro build into dist/
npm run preview    # serve dist/ locally
```

`prebuild` runs `sync:resume`, which refreshes `src/data/resume.json` from `../JobApplyFramework/Assets/resume.json` when that file exists and has changed. If the source is missing it warns and the build carries on with the snapshot already in the repo. After a build, check `git status`: a changed `resume.json` is CV content that needs review before it ships.

A build passing is the project's check. Run the tests too when you touch data or CV logic:

```bash
npm test           # vitest suites under src/ plus the resume sync tests
npm run check      # astro check (type-checks .astro files)
```

## npm scripts

| Script | What it does |
|---|---|
| `dev` / `start` | Astro dev server |
| `build` | Resume sync, then `astro build` |
| `preview` | Serve the built `dist/` |
| `check` | `astro check` |
| `test`, `test:unit`, `test:sync`, `test:watch` | Vitest suites and the sync script's tests |
| `sync:resume`, `sync:resume:check` | Refresh `src/data/resume.json` (the `:check` form is a dry run) |
| `build:archive` | Rebuild `src/data/resumeArchive.json` from past tailored resumes in JobApplyFramework |
| `scan:tokens` | Rebuild `src/data/tokenUsage.json` (which selectors use which token, shown on the styleguide) |
| `resume:pdf` | Regenerate `public/downloads/Prince-Rehman-Resume.pdf` |
| `deploy` | Build and publish to `gh-pages`; see [Deploy](deploy.md) |
| `gateway:dev`, `gateway:deploy` | Run or deploy the CV gateway Worker |

## Styling rules

- Keep to Prism. New UI reuses the glass surface recipe (`--glass-bg`, `--glass-border`, the `--highlight-*` bevel shadows, `--brand-glow` on hover) and the type tokens (`--font-display` for headings, `--font-body`, `--font-ui` for labels).
- Every theme and finish must work: use tokens, never hard-coded colours, so the theme switcher and the seasonal schedule re-skin new work with no extra code.
- Brand wordmarks render through `BrandName.astro`, never as plain text.
- A card with more than one destination is a container with explicit links, not one card-wide anchor (nested anchors are invalid HTML). `ProjectCard` and the "Also building" card follow this.
