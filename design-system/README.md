# Prism

Prism is the design system behind **princerehman.com**, the personal-brand
portal for P. R. Manjee. It is a glass system: every surface in it is a piece
of tinted, beveled, backlit material, and the whole page is lit from one
direction. Four themes re-skin that material without changing a single
component, because every colour, space, radius and curve in the system
resolves to a token.

This system was extracted from the site's own source at
`princemanjee/princerehman.com`, commit `398689e`. The values here are the
values that ship.

---

## The idea

Most systems describe a surface as a rectangle with a background colour.
Prism describes it as a physical object, and it is consistent about that
in three ways:

**Light comes from above.** Every surface carries a crisp lit edge at the
top (`highlight-top`), a diffuse bloom just under it (`highlight-top-soft`),
a return bounce at the bottom (`highlight-bottom`, `highlight-bottom-soft`)
and side shading that reads as thickness (`shadow-side`). That is one bevel
recipe, six inset shadows, and it is the same on a panel, a card, a button,
a nav pill and a chip. Only the depth changes.

**Raised things are lit, recessed things are dark.** A button is raised: it
takes the bevel plus an outward drop shadow, and it lifts four pixels on
hover. A form control is recessed: it takes an inset dark shadow at the top
(`shadow-input-recess`) and sits into the surface. A reader should be able
to tell which is which with the text blurred out.

**The material changes, the geometry does not.** Three of the four themes are
glass: frosted, saturated, with a wet diagonal gloss. The fourth, neomorphic,
is not glass at all: it kills backdrop blur entirely, replaces the bevel with
a soft dual shadow in warm sand, and lays a dry sandpaper grain over every
surface. The layout, the spacing and the radii are untouched. This is the
system's one real material switch, and the grain is what keeps it from
collapsing into the pale light theme.

---

## Content fundamentals

Type does three jobs here, and the face tells you which one.

| Job | Family | Where it appears |
| --- | --- | --- |
| Display | `Cormorant Garamond` | The wordmark, every heading, card and panel titles |
| Reading | `Inter` | Body copy, taglines, helper text, input values |
| Chrome | `Geist` | Button labels, nav items, field labels, chips, badges |
| Technical | `JetBrains Mono` | Code, token names, anything a reader would copy |

Rules that follow from that:

- **Headings are display serif, in sentence case.** They use
  `leading-tight` (1.05) and `tracking-tight` (-0.02em). A heading set at
  body leading looks broken here; the tight leading is what makes the serif
  read as display rather than as long-form.
- **Labels are uppercase Geist with `tracking-widest`.** Never set uppercase
  without that 0.1em. Field labels, fact labels and availability badges all
  use it, and they all sit at `color-fg-muted` so they recede behind the
  value they name.
- **Body copy runs on a character measure, not a layout width.** The
  `content-width-*` tokens govern how wide a *layout* may run. A paragraph
  stays on a `ch` cap (the PageHeader meta line is 56ch) because past roughly
  75 characters a line gets harder to read, not better. Widening the page
  never widens the prose.
- **Four text weights, in order of loudness.** `color-fg-primary` for
  headings and input values, `color-fg-secondary` for body copy,
  `color-fg-tertiary` for taglines and meta, `color-fg-muted` for labels and
  placeholders. If a piece of copy does not obviously belong to one of those
  four, it is probably two pieces of copy.

---

## Visual foundations

### Colour is OKLCH, and that is load-bearing

Every chromatic value in the system is written `oklch(L C h / alpha)`. This
is not a stylistic preference. OKLCH is perceptually uniform, so lightness
and chroma can be manipulated directly, and contrast can be computed rather
than eyeballed. The system depends on that in two places:

1. **Theme derivation.** A theme is largely the same hues at different
   lightness. The light theme is the dark theme's accents pulled down in L
   and up in C so they hold against a pale ground.
2. **The palette generator.** Prism ships a runtime palette engine that
   takes a base hue, a mixing model and a contrast target, and emits a whole
   coherent palette, with a guardrail that pushes an accent's lightness away
   from the surface until it clears 3:1. That guardrail is only writable
   because the colour space is uniform. See `palette-engine.md`.

The accent structure is a triad, twice over. `accent-royal` is the primary
with `-bright` and `-deep` siblings; `accent-emerald` is the secondary with
the same. A lit control is always a vertical gradient from `-bright` through
the base to `-deep`, which is why a primary button, an active nav pill and a
lit chip all read as the same object at different sizes.

### The glass tokens are a material, not a colour

`glass-bg`, `glass-bg-hover`, `glass-border` and `glass-border-strong`
describe the body of the material. In glass themes they are white at very
low alpha (4% on dark, 55% on light) over a blurred, saturated backdrop. In
neomorphic they become an opaque sand surface and the blur goes to zero.

A surface is never given a literal background. It is given `glass-bg` and the
bevel, and the page gradient behind it does the rest.

### Space and radius carry hierarchy

The spacing scale is nine steps from `space-2xs` (0.25rem) to `space-4xl`
(6rem). The radius scale is seven steps from `radius-sm` (8px) to
`radius-3xl` (56px), plus `radius-full`.

Radius is tied to size on purpose: a small panel is 16px, a large one 48px,
an extra-large one 56px. A big surface with small corners reads as a page
region; a big surface with large corners reads as an object. Prism wants
objects.

### Motion is short and physical

Three durations (`duration-fast` 0.15s, `duration-base` 0.3s,
`duration-slow` 0.4s) and one house curve, `easing-out`
(`cubic-bezier(0.16, 1, 0.3, 1)`), which is a fast start and a long settle.

The button's lift on hover and depress on press are treated as part of the
component rather than as decoration, so they survive `prefers-reduced-motion`;
what reduced motion does is shorten the transition to 60ms so the change is
near-instant instead of a slow slide. Everything else that moves is disabled
under reduced motion.

---

## Iconography and brand

Prism has almost no icon set. That is deliberate: the chrome is carried by
shape and light rather than by glyphs. The two icons that exist are a nav
caret (11x7) and a select caret (12x8), both drawn inline, both sitting at
`color-fg-muted` and shifting to `accent-royal-bright` on focus.

The brand itself is two objects, and they are protected.

**The orb** (`BrandMark`) is a polished glass medallion holding an embossed
chevron. The chevron is a stroked path, `M 34 20 L 70 50 L 34 80`, at stroke
width 10 with round caps and joins. It is never a font glyph, so it stays
pixel-exact at any size.

**The wordmark** (`BrandName`) sets "P. R. Manjee" in Cormorant Garamond at
weight 600, filled with `brand-color` and haloed with `brand-glow`.

Five rules govern both, taken from the system's own brand guidelines:

1. **Protected elements.** "Prince Rehman" and "P. R. Manjee" are protected
   display elements. Cormorant Garamond at 600, fill `--brand-color`, ambient
   halo `--brand-glow`, applied through the `prism-polished` SVG filter.
2. **Cross-theme contrast.** Brand colour and glow are redefined per theme so
   the wordmark never matches the body text beside it. On dark and hybrid the
   fill is a pale luminous blue-white; on light and neomorphic it darkens to
   deep royal so it stays the strongest element on the page.
3. **Never substitute the typeface.** The wordmark is always Cormorant
   Garamond. Body text near it may be Inter and chrome may be Geist. Other
   display headings may use Cormorant Garamond, but they may not visually
   outweigh the wordmark.
4. **Filter precedence.** `prism-polished` is the canonical wordmark
   treatment. The stronger `prism-embossed-pronounced` is reserved for the
   chevron inside the orb. Never apply it to text.
5. **Glow on theme switch.** The glow scales with theme luminance: brighter
   on dark, softer on light, suppressed on neomorphic. That is controlled by
   the alpha on `--brand-glow` per theme, never by a component override.

The SVG filters those rules depend on are written out in `brand-filters.md`.
Without them in the document, the wordmark renders as flat coloured text.

---

## Usage rules

These are the rules that keep the system from drifting. They are stated in
terms of tokens, because a value that is not a token is a value that will not
follow a theme switch.

**Every colour, space, shadow, radius and duration comes from a token.**
Never `padding: 16px`; write `padding: var(--space-md)`. Never
`color: #1e90ff`; write `color: var(--accent-royal)`. A genuinely new numeric
value means a new token, not an inline literal.

**Compose primitives before writing a component.** Roughly nine times in ten,
a new "card" is `GlassPanel` plus `Stack` plus `Grid`. The shape of a section
varies; the surface does not.

**Bespoke classes get no finish.** The gloss and grit overlays are attached
to the primitive class names. A `<div class="my-card">` with its own
background and radius will render flat in every theme and gritless in
neomorphic, next to panels that are neither. This is the single most common
way the system gets broken.

**Every rectangular control is a `GlassButton`.** Pass `href` when link
semantics matter and it renders an anchor; omit it and it renders a button.
For an interactive chip, use `GlassButton` at size `sm`, `primary` for the
active state and `secondary` for inactive. Do not invent a `--active`
modifier.

**Every display-only pill is `.tech-tag`.** Use `.tech-tag--accent` for a
matched or active reading.

**Nested panels must tint apart.** Outer panel is base glass; the first nest
takes `--panel-c1` at 18 to 22 percent; the second takes `--panel-c2` at 30
to 36 percent. Without that step, three layers of the same glass read as one
soft blur.

**Scoped CSS is for position, never for surface.** Margin, padding, gap and
grid placement are fine to write locally. Background, border, radius and
box-shadow are not: those belong to a primitive.

**Check all four themes before calling it done.** A change that looks right
on dark and inverts badly on light is not finished. The neomorphic theme in
particular will expose any surface that got its blur or its bevel from
somewhere other than a token.

---

## What is in this system

- `tokens.json` holds every token: 30 colours across 4 themes, 30 type
  styles in 5 groups, and the spacing, radius, layout, duration, easing,
  leading, tracking and shadow families.
- `components/` holds 16 components. Each has guidelines and a live preview.
  `components/bundle.css` is the whole component stylesheet, flattened from
  the scoped Astro styles and `global.css`, with the authored selectors
  intact.
- `components/index.d.ts` documents every component's prop contract.
- `assets/Brand/` holds the orb mark and the app and social images, copied
  from the repository unchanged.
- The further sections cover the themes, the palette engine, the surface
  finish recipe, composition rules, the brand filters, state colours and
  accessibility.

### Consuming it outside the site

Prism ships **no JavaScript bundle**. Every component is markup plus CSS, so
a consumer on any stack reproduces a component by rendering the class names
in its guidelines and loading `tokens.css` followed by
`components/bundle.css`. Set `data-theme` on `<html>` to switch themes. The
Astro components in the source repository are convenience wrappers over
exactly those class names.

The font families are loaded from Google Fonts by the site's layout, not
bundled here. To reproduce the system, load
`Cormorant Garamond` (400, 500, 600, 700), `Inter` (300 to 900),
`Geist` (400 to 700) and `JetBrains Mono` (400 to 600).

---

## Not carried across

Stated plainly, so nobody assumes this system is more complete than it is.

**Not tokenised, and living in `components/bundle.css` instead:**

- `--glass-blur` and `--glass-saturate` vary per theme (8px/140%, 12px/160%,
  10px/150%, 0px/100%). The token format holds one value per non-colour
  token, not one per theme, so they are reproduced in the stylesheet keyed
  exactly as the source keys them.
- `--surface-popover` is `color-mix(in oklch, var(--bg-2) 95%, transparent)`.
  It is a derived value by design: it resolves lazily so it follows every
  theme, including a generated palette. A token file cannot hold that.
- `--brand-filter-xs` is an SVG filter reference (`url(#...)`), not a colour.
- `--oz-color` is set at runtime by the palette engine, not declared
  statically.
- The `--text-*` scale is carried twice: as named type styles in
  `tokens.json`, and as custom properties in the stylesheet, because the
  source reads them both ways.

**Not tokenised in the source either.** Several state colours are written as
literal `rgba()` in component styles rather than as tokens: the error border
and text, the required-asterisk amber, and both availability badge variants.
They are documented with their exact values in `states.md`. They do not
follow a generated palette, and tokenising them is the clearest single
improvement available to this system.

**The fifth theme mode.** The source has five `data-theme` values. `system`
is not a palette: it resolves to the light or dark values through
`prefers-color-scheme`, and its declarations are byte-for-byte copies of
those two. It is carried as documentation in `themes.md` rather than as a
fifth theme, which would have duplicated 60 values.

**Not extracted.** Four higher-order compositions are page chrome rather than
reusable surfaces and are documented in `composition.md` rather than given
cards: the full `CaseStudy` layout, `MobileNav`, `PrismPanel` (the floating
theme and palette switcher) and `Footer`. `Hero` and `TokenUsage` are also
left out; `Hero` is a one-off composition of `Container` and display type.

**Two folders in the repository are not this system.** `GlassDesign1/` and
`GlassDesign2/` are a separate imported React and shadcn glassmorphic kit,
and `src2v1/` is an earlier snapshot of the site. Neither is what ships, and
neither was extracted.

**One documentation defect found while extracting.** The repository's
`COMPONENTS.md` documents `Container` as taking `size="md | lg | xl | full"`.
The component actually accepts `sm | md | lg | xl | 2xl` and has no `full`.
The type declarations here follow the code.
