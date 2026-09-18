# Composition rules

The system's own catalog opens with a line worth repeating: read this before
you write any new card, panel, pill or button markup. Prism is small on
purpose, and it stays coherent because new work composes existing primitives
instead of adding new surfaces.

## Before writing a new component

Three questions, in order:

1. **Could `GlassPanel` plus `Stack` plus `Grid` build this?** Roughly nine
   times in ten the answer is yes. The shape of a section varies between
   pages; the surface does not.
2. **Is the visual treatment genuinely new?** A different finish, a new
   shape that does not exist yet. If so it belongs in the token file or as a
   global class, not as a scoped style inside one component.
3. **Does it duplicate an existing primitive's surface?** Background plus
   border plus radius plus shadow. If yes, you are re-inventing a primitive.
   Use the primitive.

If a new component is genuinely warranted: compose it from existing
primitives in the markup, keep its scoped CSS to layout-level positioning
only (margin, padding, gap, grid placement, never surface treatment), and add
it to the catalog.

## Panel nesting

Nested panels have to tint apart or three layers of the same glass read as
one soft blur.

The tint classes set a variable and nothing else:

```
.panel-a -> --panel-tint: var(--panel-c1)
.panel-b -> --panel-tint: var(--panel-c2)
.panel-c -> --panel-tint: var(--panel-c3)
.panel-d -> --panel-tint: var(--panel-c4)
```

The background is then applied by the consumer's own scoped CSS, so it wins
the cascade:

```css
background:
  linear-gradient(0deg,
    color-mix(in oklch, var(--panel-c1, var(--accent-royal)) 20%, transparent),
    color-mix(in oklch, var(--panel-c1, var(--accent-royal)) 20%, transparent)),
  var(--glass-bg);
```

The rule: outer panel is base glass, the first nest takes `--panel-c1` at 18
to 22 percent, the second nest takes `--panel-c2` at 30 to 36 percent. This
is a depth cue, not a per-section rainbow. Four colours exist so that a
layout with several sibling regions can differentiate them; they are not
there to make every card a different colour.

The four colours come from the active palette's own colours: presets use
their real palette colours, mono swatches derive them from hue rotations of
the base.

## Anti-patterns

Each of these appears in the system's catalog as an explicit "do not":

- A `<div>` with inline `background: rgba(255,255,255,0.05)` and a
  `border-radius`. Use `GlassPanel`.
- A bespoke chip class with its own padding, radius and background. Use
  `.tech-tag`.
- A bespoke button class. Use `GlassButton`.
- An inline global style block on a page to override a primitive. Fix the
  primitive, or use the right primitive.
- Hardcoded colour or size values. Use tokens.
- A new `.cv-foo-card`, `.work-foo-card`, `.about-foo-card` with duplicated
  surface CSS. The shape varies between sections; the surface does not.

## Verifying a change

1. The build succeeds.
2. Grep the built HTML for any new bespoke class names you introduced. There
   should be no surface treatment in scoped component styles.
3. Open the page beside another one. Same panels, same buttons, same chips?
4. Switch through all four themes. Does the work track every one?

## Compositions not extracted into this system

Four higher-order pieces in the source are page chrome rather than reusable
surfaces, and are described here rather than given component cards.

**CaseStudy** is the full case-study page layout, with two-pane and
multi-column modes, section panels, feature bullets, decision blocks,
download cards and continue-reading cards. Each of those inner surfaces wears
the same bevel-plus-gloss finish as the big panels, applied through
`global.css` rather than through its own classes. It is data-driven from a
single case-studies module, so the card and the page can never disagree about
a project. Do not copy this pattern for non-case-study content; compose
`GlassPanel`, `Stack` and `Grid` instead.

**MobileNav** is the mobile disc trigger plus a full glass panel overlay. It
pairs with `NavBar`: a new top-level page has to be added to both, or the
navigation silently disagrees with itself between breakpoints.

**PrismPanel** is the floating theme and palette switcher, the control surface
for the palette engine. Exactly one per page, rendered by the layout.

**Footer** repeats the brand lockup at `xs` size with the per-surface filter
variant.

`Hero` and `TokenUsage` are likewise not extracted. `Hero` is a one-off
composition of `Container` and display type for landing pages, and is worth
reaching for only when a page genuinely needs hero treatment.
