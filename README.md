# princerehman.com

Personal-brand portal for P. R. Manjee. Built on Astro, deployed to GitHub Pages, styled with the Prism design system.

## Local development

Requires Node.js 20 or later (Node 22 recommended).

```bash
npm install
npm run dev
```

Site is then available at http://localhost:4321. Hot module replacement reloads on save.

## Build

```bash
npm run build
```

Output goes to `dist/`. Preview with `npm run preview`.

## Deploy

Built locally and published to the `gh-pages` branch (no GitHub Actions). `npm run ship` does the whole thing in one command: pull, install, build, check, publish and push. Details in [docs/deploy.md](docs/deploy.md).

## Blog

`/blog` is part of this Astro site: posts are Markdown (or HTML) files in [blog/](blog/README.md), shown with the same layout as every other page. Drop a `.md`, `.txt` or `.html` file (or a folder with media) into `blog/drop/` and run `npm run blog:publish`, or write a post straight into `blog/_posts/`. The blog's earlier Jekyll version and its Hyperreal 3D look are kept in [archive/blog-hyperreal/](archive/blog-hyperreal/README.md).

## Documentation

The [docs/](docs/README.md) library covers how the site is built, its content model (case studies, recent projects, CV data), and deploy.

First-time setup is documented in `SETUP.md`.

## Project status

- **Session 1 (this version):** infrastructure, deploy pipeline, placeholder page with theme toggle plumbing. Site loads and serves; styling is minimal.
- **Session 2:** Prism design system foundations (OKLCH token system, glass components, full theme switching).
- **Session 3:** Landing page content sections (hero, about, selected work, writing, services, contact).
- **Session 4:** Google Sites elimination and content consolidation.

See the Notion task board for the full plan.

## Stack

- [Astro 5](https://astro.build) for static site generation
- TypeScript for type-checked component code
- CSS custom properties for theming
- GitHub Actions for deploy automation
- GitHub Pages for hosting
- Squarespace for domain registration
