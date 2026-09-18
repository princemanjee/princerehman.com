# About this folder

This is the Prism design system, extracted from this repository's own source
and published as a Design System artifact.

`design-system.json` is the artifact's index. Everything beside it is the
system's content: the brand book, the token file, the component guidelines
and previews, the flattened component stylesheet, and the brand assets.

## Where it came from

| Output | Source |
| --- | --- |
| `tokens.json` | `src/styles/tokens.css`, `src/styles/typography.css` |
| `components/bundle.css` | the scoped styles in `src/components/*.astro`, plus `src/styles/global.css` |
| `components/index.d.ts` | the `Props` interfaces in `src/components/*.astro` |
| `README.md`, sections | `COMPONENTS.md`, `src/pages/styleguide/index.astro`, `src/lib/prism-palette.ts`, `src/data/prismSwatches.ts` |
| `assets/Brand/*` | `public/`, copied unchanged |

## Keeping it current

This folder is a snapshot, not a build output. Nothing generates it and
nothing reads it back into the site. If the tokens or the components change,
the system has to be re-synced: read the sources again, merge the changed
values into these files, and republish only the files that changed.

`tokens.json` carries a `meta` block recording the repository, the commit and
the paths each part came from, which is what a re-sync reads to know what was
covered last time.
