# princerehman.com documentation

How the site is built, where its content lives, and how it gets to the live domain.

| Guide | What it covers |
|---|---|
| [Building](building.md) | Stack, repository layout, local development, the build and its checks, npm scripts |
| [Content model](content-model.md) | Every data file that feeds a page, and how to add a case study, a recent project, or CV data |
| [Deploy](deploy.md) | Local build published to the `gh-pages` branch, the custom domain, the CV gateway Worker |

Related documents elsewhere in the repo:

- `design-system/README.md`: Prism, the design system the site is styled with (tokens, themes, surfaces, components).
- `COMPONENTS.md`: the component inventory.
- `SETUP.md`: first-time setup of the GitHub repo, Pages and the Squarespace domain.
- `scripts/README.md`: the build and data scripts.
- `gateway/README.md`: the Cloudflare Worker behind the Adaptive CV's job-description matching.

## The sites around this one

Three separate sites share the princerehman.com name. This repo is only the first.

| Site | Source | Notes |
|---|---|---|
| `princerehman.com` | this repo | Astro, served from the `gh-pages` branch |
| `cv.princerehman.com` | the `princemanjee.github.io` user site | Each public repo with Pages on is served as a folder: `cv.princerehman.com/<Repo>/` (papers, FleetCommand, Design Systems) |
| `hope.princerehman.com` | the Hope repo | Separate project |

A link to `princerehman.com/<Repo>/` is a 404: those folders live on `cv.princerehman.com`.
