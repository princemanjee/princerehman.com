# GlassPanel

The system's universal surface: thick frosted glass with a curved bevel, side
shading for thickness, a three-layer ambient drop shadow and a royal
atmospheric glow.

Use it for every panel-shaped container. A section card, a hero block, a
drawer, a popover surface, a role card wrapper, a page-level content block.
Roughly nine out of ten new "cards" in this system are a GlassPanel holding a
Stack.

## Markup

```html
<div class="glass-panel glass-panel--lg glass-panel--padded">
  ...
</div>
```

Framed, which adds the metallic ring and four chrome screws:

```html
<div class="glass-panel-framed glass-panel-framed--lg">
  <div class="glass-panel glass-panel--lg glass-panel--framed-inner
              glass-panel--framed-inner--lg glass-panel--padded">
    ...
  </div>
  <div class="glass-panel-screw glass-panel-screw--tl" aria-hidden="true"></div>
  <div class="glass-panel-screw glass-panel-screw--tr" aria-hidden="true"></div>
  <div class="glass-panel-screw glass-panel-screw--bl" aria-hidden="true"></div>
  <div class="glass-panel-screw glass-panel-screw--br" aria-hidden="true"></div>
</div>
```

## Size

Size sets the radius and the padding together, so a panel's roundness always
matches its weight.

| Size | Radius | Padding |
| --- | --- | --- |
| `sm` | `radius-md` 16px | `space-md` |
| `md` | `radius-lg` 24px | `space-lg` |
| `lg` (default) | `radius-2xl` 48px | `space-xl` |
| `xl` | `radius-3xl` 56px | `space-2xl` |

Drop `glass-panel--padded` when the caller manages its own padding, or the
baseline will fight it.

## What the consumer provides

The content and its layout. The panel supplies surface only: background,
border, bevel, shadow, radius and the finish overlay. Do not add a background
or a box-shadow to a panel, and do not put surface treatment in the scoped
CSS of whatever you build inside it.

## Rules

- **Nested panels must tint apart.** Outer is base glass, first nest takes
  `--panel-c1` at 18 to 22 percent, second takes `--panel-c2` at 30 to 36
  percent. Three layers of untinted glass read as one blur. See
  `composition.md`.
- **Use `framed` sparingly.** It is a feature treatment. More than one framed
  panel on a page and neither reads as featured.
- **The finish comes from the class name.** A div styled to look like a panel
  gets no gloss and no grain, and will be visibly the odd one out in
  neomorphic.
- In neomorphic the panel drops its border and blur entirely and takes the
  dual shadow instead. That happens automatically, keyed on `data-theme`.
