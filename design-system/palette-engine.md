# The palette engine

Prism generates palettes at runtime. A visitor can pick a base hue, a colour
mixing model and a contrast target, and the system emits a whole coherent
palette that overrides the static tokens as inline custom properties on
`<html>`. This is the part of Prism that most depends on the colour space
being OKLCH, and it is why the token file is written in OKLCH rather than in
hex.

The engine is a pure module with no DOM access and no colour library.

## What it emits

A generated palette overrides the background stops, the atmospheric overlays,
the whole glass and bevel set, the neomorphic shadow trio, both accent triads,
the brand colour and glow, optionally the four text tokens, and four panel
tint colours (`--panel-c1` through `--panel-c4`). Presets may also set
`--bg-gradient`, a full multi-stop gradient that flows through the palette's
own colours; when it is set it wins over the four background stops.

## The algorithm

1. **Pick a base lightness and chroma** for the primary accent from the active
   theme. Dark, hybrid and system-dark use a slightly higher L so the accent
   reads against deep surfaces; light, neomorphic and system-light use a lower
   L so it stands out against a pale one.
2. **Derive the alt accent hue** from the mixing model: analogous is base plus
   30 degrees, split-complementary is base plus 150, complementary is base
   plus 180. Hue wraps modulo 360.
3. **Reuse the same L and C scale** for the alt accent, so both triads have
   the same internal structure.
4. **Derive brand colour and glow** from the base hue, using canonical values
   for either a pale luminous tint on dark surfaces or a deep saturated tint
   on light ones.
5. **Apply the contrast guardrail.** Convert the candidate accent and the
   mode's canonical surface through OKLCH to OKLab to linear sRGB to gamma
   sRGB, compute WCAG relative luminance and the contrast ratio. If the
   accent falls below 3:1 against its surface, push its lightness away from
   the surface's in steps of 0.02, up to 20 iterations, then apply the same
   delta to the `-bright` and `-deep` siblings so the triad stays coherent.

Step 5 is the reason the system can hand the palette to a visitor without the
result becoming unreadable. Three to one is the threshold for a perceptible
colour block, not for body text, which is the right target for an accent.

## Two kinds of swatch

The system ships 19 starter swatches in two kinds.

**Mono** swatches are a single OKLCH base hue. The generator renders them with
two analogous neighbours at plus and minus 30 degrees. `royal-default` is the
launch palette (L 0.50, C 0.18, h 263) and carries fixed extras so White and
Gold ride alongside Royal Blue.

**Palette** swatches are fixed multi-colour presets that bypass the mixing
model entirely: Royal and Gold, Charcoal Noir, Pride, Halloween, Christmas,
Patriotic, Lavender Spring and others. A preset may carry an explicit role
map that assigns background, panel, text and accent colours separately for
dark and for light, so the same preset can flip its arrangement by mode.
Patriotic is the clearest case: navy ground with white text on dark, white
ground with navy text on light. Hybrid and neomorphic arrangements are
derived from those two.

Swatch ids are a contract. A date-driven schedule config references them by
id to pick a seasonal default, so renaming or reordering one breaks the
schedule. That schedule distinguishes a soft default, which applies only to
visitors who have never picked a theme, from a forced one, which overrides a
saved theme until the visitor picks during the forced window.

## The Oz accent

`--oz-color` is an alternate accent that stays distinct from whatever palette
is active. The runtime sets it by looking at the active base hue: normally
emerald, `oklch(0.58 0.15 152)`, but ruby, `oklch(0.50 0.21 18)`, when the
hue lands in the green band between 100 and 180 degrees, so the alternate
still reads as an alternate on a green-keyed palette. The name is the Emerald
City, and the ruby is Dorothy's slippers.

Use it through `.oz`, `.oz-bg`, `.oz-border`, `.oz-glow` or
`<GlassButton variant="oz">` on a call to action that must break out of the
active palette. It is the only accent in the system that is guaranteed
distinct in every palette, which is exactly what a break-out CTA needs.
