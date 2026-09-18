# BrandName

The wordmark. Cormorant Garamond at weight 600, filled with `--brand-color`,
haloed with `--brand-glow`, and given a rounded specular bevel by the
`prism-polished` SVG filter.

This is the clearest moment of recognition on every page, which is why its
identity declarations carry `!important`: family, weight, letter spacing and
colour are guarded against an accidental page-level override.

## Markup

```html
<span class="brand-name brand-name--lg">P. R. Manjee</span>
```

## Variants and sizes

Three text variants: `full` renders "P. R. Manjee", `short` renders "Manjee",
`initials` renders "PRM".

| Size | Font size |
| --- | --- |
| `xs` | 25px, and a per-surface filter |
| `sm` | 32px |
| `md` | 56px |
| `lg` (default) | 76px |
| `xl` | `clamp(64px, 8vw + 1rem, 104px)`, tighter tracking, stronger glow |

## The xs filter

`xs` does not hardcode its filter. It reads `--brand-filter-xs`, which each
theme sets to the right variant: the tinted `prism-polished-small` on pale
grounds, the `prism-polished-small-bright` on dark ones. A surface with a
hardcoded ground that does not match the active theme, such as the mobile nav
panel, overrides that variable locally.

The reason the small filter is tinted rather than white: at large sizes a
white specular covers only the top edges of each glyph, but at 25px it covers
most of the glyph and washes the wordmark pale.

## Dependencies

The `prism-polished` filter must be in the document, and Cormorant Garamond
must be loaded. Without the filter the wordmark is flat coloured text;
without the face it falls back to Georgia and stops being the wordmark. See
`brand-filters.md`.

## Rules

1. **Never substitute the typeface.** Always Cormorant Garamond. Other
   display headings may use it too, but may not visually outweigh the
   wordmark.
2. **Do not recolour it.** `--brand-color` is already redefined per theme so
   the wordmark never matches the body text beside it: a pale luminous
   blue-white on dark and hybrid, deep royal on light and neomorphic.
3. **Do not tune the glow per component.** It scales with theme luminance
   through the alpha on `--brand-glow`, which is a token, not a component
   override.
4. Both "Prince Rehman" and "P. R. Manjee" are protected display elements
   under these rules.
