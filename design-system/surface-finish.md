# The surface finish

Two recipes make up the material language. Every surface in the system wears
one of them, and which one it wears is keyed only on `data-theme`, never on
whether the palette happens to be light or dark. That matters: the light
glass theme and the neomorphic theme share a pale ground, and the finish is
the only thing telling them apart.

## The bevel

Six inset shadows, in this order, on every panel-shaped surface:

```css
box-shadow:
  inset 0  2px 1px var(--highlight-top),
  inset 0  4px 8px var(--highlight-top-soft),
  inset 0 -2px 1px var(--highlight-bottom),
  inset 0 -4px 8px var(--highlight-bottom-soft),
  inset  3px 0 8px var(--shadow-side),
  inset -3px 0 8px var(--shadow-side);
```

A crisp lit edge at the top, a diffuse bloom under it, the return bounce at
the bottom, and side shading for thickness. Buttons use the same six at 6px
instead of 8px; chips use a lighter three-layer version. Because every layer
is a token, the whole bevel re-tints on a theme switch with no other change.

Then the ambient drop shadow, which is literal rather than tokenised colour
because it is shadow rather than material: three layers on a panel
(`shadow-panel-ambient`), two on a card or a button.

## The gloss, and the grit

The finish itself is an `::after` that covers the box. It inherits
`border-radius`, so it never spills past a rounded corner, and it needs no
`overflow: hidden`, which would clip the ambient shadow. It sits at `z-index:
0` and every direct child of the surface is lifted to `z-index: 1` above it.

**In glass themes** it is a high polish: a diagonal reflection streak at 125
degrees plus a top gloss at 180 degrees, both white at low alpha fading to
transparent by roughly a third of the way down.

Large surfaces get both gradients. Buttons and the panel trigger get a
softer top-only sheen, deliberately, because their labels are bare text and a
diagonal streak crossing a word hurts legibility. That is a hard rule in the
source and it is the reason the two finish rules are split.

**In neomorphic** there is no gloss at all. Instead, two layers of SVG
fractal noise, a coarse cloudy tooth at base frequency 0.7 over 120px and a
finer speckle at 0.45 over 80px, at 32 percent opacity, with no blend mode so
the dry black and white grit reads at full strength. Backdrop blur is killed
with `!important` on every surface including the form controls, which cannot
host a pseudo-element and so have no other way to lose their frosting.

Buttons get no grain in neomorphic either, for the same legibility reason.

## Which classes get a finish

This is the part that matters when you write new markup, because **the finish
is attached to class names**. Full finish, meaning gloss or grit:

`.glass-panel`, `.case-study-card`, `.nav-bar`, `.nav-dropdown-menu`,
`.mobile-nav-panel`, `.prism-panel`

Button-weight finish, meaning top sheen only, matte in neomorphic:

`.glass-btn`, `.prism-trigger`, `.mobile-nav-trigger`, `.glass-field-shell`

Chip-weight finish, meaning a lighter bevel plus sheen:

`.tech-tag`, `.case-study-tech-tag`, `.case-study-card-availability`

Anything else gets nothing. A `<div class="my-card">` with its own background
and border radius renders flat in all four themes and stays glossy-free in
neomorphic while every surface around it has gone dry. This is the single
most common way the system gets broken, and it is silent: nothing errors, the
page just stops looking like itself.

## The field shell

A form control needs a gloss like everything else, but an `<input>` cannot
carry a pseudo-element. The system solves this with `.glass-field-shell`, a
`<span>` wrapped around the control whose only job is to host the `::after`.
If you reproduce a form control, reproduce the shell too, or the control will
be the one matte thing in a glossy form.
