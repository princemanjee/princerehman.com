# Brand assets

Copied from the repository unchanged. Each file's original path is given
below; nothing here was redrawn or regenerated.

| File | From | What it is |
| --- | --- | --- |
| `prism-orb.svg` | `public/favicon.svg` | The brand mark, standalone |
| `favicon-32.png` | `public/favicon-32.png` | Browser tab, 32px |
| `favicon-96.png` | `public/favicon-96.png` | Browser tab, high density |
| `apple-touch-icon.png` | `public/apple-touch-icon.png` | iOS home screen, 180px |
| `app-icon-512.png` | `public/android-chrome-512.png` | Android and PWA, 512px |
| `social-card.png` | `public/social-card.png` | Open Graph preview image |

## The orb, standalone

`prism-orb.svg` is the self-contained version of `BrandMark`. Where the
component builds the orb out of backdrop blur, layered inset bevels and an
external SVG filter, this file draws the same object entirely inside itself:
a four-stop radial gradient for the glass body, a linear gradient for the top
bevel arc, a radial glow ring, a bright outer stroke, a dark inner stroke for
thickness, and the chevron under a single-light emboss filter.

Use it anywhere the system's CSS is not loaded: a favicon, an avatar, an
email signature, a slide, a README badge. It needs no stylesheet, no filter
definitions and no backdrop-filter support.

The component and this file are two renderings of one mark, not two marks.
If the chevron geometry ever changes, both have to change: the path is
`M 34 20 L 70 50 L 34 80` at stroke width 10 in each.

## Ink

The orb is not a single-ink mark and does not use `currentColor`. Its glass
body is fixed navy (`#0a0e27` through `#5d7eb8`) with a royal glow at
`#5b8cff`, and the chevron is `#dbe5fa`. That is the dark-theme appearance,
baked in. On a light ground it still reads, because the orb is a dark object
either way, but it does not follow the theme the way the component does.

If you need the mark to track a theme, use the component and let it read
`--brand-color`.

## The social card

`social-card.png` composes the orb beside the wordmark in the same
arrangement as `PageHeader`. That is deliberate: a visitor who clicks a
shared link sees the same lockup on the page they land on. If the header
composition changes, this image is stale.

## Rules

- These files are the mark. Do not recreate, retrace, recolour or
  letter-space them. If a placement needs something these do not cover, ask
  for the asset rather than approximating it.
- Do not put the wordmark into an image. It is live text under an SVG
  filter so it stays sharp and selectable, and so it can follow the theme.
  The social card is the one exception, because Open Graph needs a raster.
