# Themes

Prism has five `data-theme` values on `<html>`, four of which are real
palettes. A theme changes colour, blur and saturation. It never changes
layout, spacing, radius or type.

```html
<html data-theme="dark">    <!-- the default -->
<html data-theme="light">
<html data-theme="hybrid">
<html data-theme="neomorphic">
<html data-theme="system">  <!-- resolves to light or dark -->
```

The dark values also sit on bare `:root`, so server-rendered HTML that has
not yet had a theme applied still looks correct.

## The four palettes

**Dark** is the launch design and the default. Deep navy frosted glass, built
from a 135 degree gradient through four blue-violet stops, with a royal wash
from the top left and a purple wash from the bottom right. Glass is white at
4 percent over an 8px blur at 140 percent saturation.

**Light** is airy off-white frosted glass with deep navy text. The accents
darken (royal drops from L 0.605 to 0.500) so they hold against a pale
ground, and the glass body rises to 55 percent white over a stronger 12px
blur at 160 percent saturation, because a light ground needs more frosting to
read as glass at all.

**Hybrid** is a dusk palette: warm grey-blue surfaces around L 0.40 to 0.45,
light text, royal accent held. It sits between light and dark rather than
being derived from either.

**Neomorphic** is the one true material change. Yellow-sand surfaces, solid
and opaque, blur at zero, saturation at 100 percent. The bevel is replaced by
a dual shadow (yellow key from the top left, warm brown from the bottom
right) and every surface carries a dry sandpaper grain. The hue was pushed
from 70 to the 75 to 90 band during development because hue 70 read as
red-orange rather than as sand.

## System

`data-theme="system"` is not a fifth palette. It carries copies of the light
and dark declarations inside `prefers-color-scheme` queries and resolves to
one of them. This system carries `dark`, `light`, `hybrid` and `neomorphic`
as themes and documents `system` here, rather than duplicating 60 values.

One thing to know when consuming it: because `system` is implemented as
duplicated blocks rather than as an alias, anything that overrides a token
for `light` must also override it inside the system-light query. The source
does this consistently in the form controls and the case-study badges. It is
the easiest place in the system to introduce an inconsistency.

## Per-theme material values

| Token | dark | light | hybrid | neomorphic |
| --- | --- | --- | --- | --- |
| `--glass-blur` | 8px | 12px | 10px | 0px |
| `--glass-saturate` | 140% | 160% | 150% | 100% |
| `glass-bg` | white 4% | white 55% | white 8% | opaque sand |
| bevel | six insets | six insets | six insets | dual shadow |
| finish | gloss | gloss | gloss | grain |

The two blur values live in `components/bundle.css` rather than in
`tokens.json`, because the token format holds one value per non-colour token
and these vary per theme. They are reproduced there keyed exactly as the
source keys them.

## Checking a change

A change is not finished until it has been looked at in all four. The order
that catches the most problems fastest:

1. **Dark**, because it is the design the system was drawn for.
2. **Light**, because that is where an inverted value shows up.
3. **Neomorphic**, because that is where a hardcoded blur, a bespoke class or
   a missing token becomes obvious: the surface stays glossy or frosted while
   everything around it has gone dry and matte.
4. **Hybrid**, because its mid-lightness ground is where weak text contrast
   shows first. See `accessibility.md`, which has measured numbers.
