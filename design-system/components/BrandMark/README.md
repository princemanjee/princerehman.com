# BrandMark

The logo orb: a polished glass medallion holding an embossed chevron. It is
the secondary half of the brand identity, and it is protected.

## Markup

```html
<span class="brand-mark brand-mark--md" role="img" aria-label="P. R. Manjee brand mark">
  <svg class="brand-mark-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <path class="brand-mark-chevron" d="M 34 20 L 70 50 L 34 80" />
  </svg>
</span>
```

The chevron is a stroked path, not a font glyph, so it stays perfectly
centred and pixel-exact at every size. Stroke width 10, round caps and joins.

## Sizes

| Size | Diameter | Use |
| --- | --- | --- |
| `sm` | 32px | Inline, and small nav placements |
| `md` | 48px | Cards and secondary placements |
| `lg` | 96px | A hero corner or an about-page sidebar |
| `xl` | 140px | The primary hero lockup |
| `hero` | 280px | A standalone hero panel. Rarely |

`sm` carries a deliberately lighter shadow stack. The full one at 32px turns
the orb to mud.

## Dependencies

The orb needs the `prism-embossed-pronounced` SVG filter present in the
document. Without it, the chevron renders flat. See `brand-filters.md`.

The SVG fills 75 percent of the orb diameter and takes its colour from
`--brand-color`, so the mark tracks the theme.

## What the consumer provides

The size, and an `aria-label` if the default is wrong for the context. If the
orb sits inside a link or a button it picks up a two-pixel lift on hover
automatically.

## Rules

- **Never apply `prism-embossed-pronounced` to text.** It is reserved for
  this chevron. At surface scale 12 it turns letterforms into sculpture.
- Do not recolour the chevron. It reads `--brand-color`, which is already
  redefined per theme so the mark never matches the body text beside it.
- A standalone, self-contained version of the mark that needs no filters and
  no backdrop blur is available as `assets/Brand/prism-orb.svg`. Use that one
  for a favicon, an avatar, an email signature or anywhere the CSS is not
  loaded.
