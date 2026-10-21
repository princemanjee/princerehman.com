# Accessibility

## Measured text contrast

These are computed, not estimated. Each OKLCH value was converted through
OKLab to linear sRGB to gamma sRGB using the same pipeline the palette engine
documents, composited over its ground, and scored with the WCAG relative
luminance formula.

**The ground assumed** is the glass panel body composited over `bg-2`, the 35
percent stop of the page gradient. That is the most common place text sits in
this system. The real page is a four-stop gradient with two radial overlays,
so an actual figure varies by a few tenths depending on where on the page the
panel sits. Treat these as the representative case, not as a guarantee for
every pixel.

| Theme | Token | Ratio | 4.5:1 body | 3:1 large |
| --- | --- | --- | --- | --- |
| dark | `color-fg-primary` | 14.95 | pass | pass |
| dark | `color-fg-secondary` | 12.20 | pass | pass |
| dark | `color-fg-tertiary` | 8.03 | pass | pass |
| dark | `color-fg-muted` | 5.17 | pass | pass |
| dark | `accent-royal-bright` | 5.63 | pass | pass |
| light | `color-fg-primary` | 16.36 | pass | pass |
| light | `color-fg-secondary` | 10.48 | pass | pass |
| light | `color-fg-tertiary` | 6.29 | pass | pass |
| light | `color-fg-muted` | 3.57 | **fail** | pass |
| light | `accent-royal-bright` | 4.24 | **fail** | pass |
| hybrid | `color-fg-primary` | 5.61 | pass | pass |
| hybrid | `color-fg-secondary` | 4.33 | **fail** | pass |
| hybrid | `color-fg-tertiary` | 3.12 | **fail** | pass |
| hybrid | `color-fg-muted` | 2.14 | **fail** | **fail** |
| hybrid | `accent-royal-bright` | 2.23 | **fail** | **fail** |
| neomorphic | `color-fg-primary` | 9.73 | pass | pass |
| neomorphic | `color-fg-secondary` | 5.74 | pass | pass |
| neomorphic | `color-fg-tertiary` | 4.25 | **fail** | pass |
| neomorphic | `color-fg-muted` | 2.86 | **fail** | pass, marginally |
| neomorphic | `accent-royal-bright` | 3.38 | **fail** | pass |

These failures are the source's, carried across rather than quietly fixed.
Read together they say something specific:

**Dark is in good shape.** Every step clears 4.5:1 including the muted one.
The token comments record a contrast tuning pass on the dark text scale, and
it worked.

**Hybrid is the problem.** Its mid-lightness ground, around L 0.45, is the
worst possible place to put light text: there is not enough range left in
either direction. Body copy at `color-fg-secondary` misses 4.5:1 by a
fraction, supporting copy fails outright, and labels and links at 2.14 and
2.23 fail even the 3:1 large-text threshold. A link in hybrid is close to
unreadable for a low-vision visitor. Fixing this means either lightening the
text scale substantially or darkening the hybrid grounds; the palette cannot
have it both ways at that lightness.

**Muted fails on all three light-ish themes.** `color-fg-muted` carries field
labels, placeholders and helper text. Those are small, and they are exactly
the copy a visitor needs when filling in a form. On light, neomorphic and
hybrid it does not reach 4.5:1.

**Links need attention on light and neomorphic.** `accent-royal-bright` is
the link colour and it lands at 4.24 and 3.38. The palette engine's guardrail
targets 3:1, which is the right threshold for an accent used as a colour
block but not for an accent used as body-sized link text.

## What the system does well

**Focus is unmistakable.** Every control gets a royal border, a 3px ring and
a 24px glow on focus, and `outline: none` is only ever paired with that
replacement. The select's caret changes colour with it, so the affordance is
not carried by the ring alone.

**Reduced motion is handled deliberately, not bluntly.** Most transitions are
removed under `prefers-reduced-motion`. The button's lift and press are kept
and shortened to 60ms instead, on the stated reasoning that the tactile
change is part of the control rather than decoration. That is a defensible
call, and it is documented at the rule rather than left implicit.

**Form semantics are correct.** Labels bind through `htmlFor` to the
control's `id`, error messages carry `role="alert"` so a screen reader
announces a change, the required asterisk carries `aria-label="required"`,
the error state sets `aria-invalid`, and decorative SVG is `aria-hidden` with
`focusable="false"`. There is a real `.sr-only` utility and it is used.

**Inputs do not trigger the iOS zoom.** The default control size is 16px
specifically so Safari does not zoom the viewport on focus. The smaller size
exists but is documented as being for controls that are not the primary
interaction.

## Rule D1: text on an accent fill always gets the halo

Any text that sits on an accent or gradient fill (primary, emerald and oz
buttons, the active nav pill, the active CV audience chip, phase tags,
availability badges, count badges, slider bubbles, selected segments) gets
the text halo. No exceptions, and no per-case contrast check to earn an
exemption: the fill's contrast changes with the mode and with every
generated palette, so the halo is what keeps the label readable everywhere.

The halo is one `text-shadow` stack in three layers, all in a colour that
contrasts with the text: a 1px outline ring in 8 directions, a tight drop
shadow and a soft glow. The colours are derived from existing tokens, so
nothing is added to the palette and the halo follows every mode and mixing
model.

| Text colour | Token | Utility class |
|---|---|---|
| Light (white on a fill) | `var(--text-halo)`, ink from `--accent-royal-deep` | `.text-halo` |
| Dark | `var(--text-halo-inverse)`, lit from `--highlight-top` | `.text-halo--inverse` |
| Follows `--color-fg-*` | `var(--text-halo-auto)`, ink in dark modes, lit in light modes | `.text-halo--auto` |

Tokens live in `src/styles/tokens.css`; the utilities and the per-mode
switch for `--text-halo-auto` live in `src/styles/global.css`. A new
component that puts text on a fill uses one of these; it does not hand-roll
its own `text-shadow`.

## Things to check when extending it

- Text over a **tinted** nested panel is not covered by the table above. A
  panel tinted at 30 percent of a palette colour changes the ground under
  its text, and the tint colour comes from a generated palette.
- The **grain** in neomorphic sits at 32 percent opacity over the surface and
  slightly lowers effective contrast for text above it. Buttons are excluded
  from the grain for exactly this reason; anything else that carries small
  text over a grained surface should be checked directly.
- **Generated palettes** are only guarded at 3:1 for accents. A visitor-chosen
  hue can produce a link that does not reach 4.5:1 as body text, in any theme.
