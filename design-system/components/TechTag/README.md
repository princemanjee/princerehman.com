# TechTag

The universal non-interactive display pill, for skills, tech stack entries,
tags and matched-skill markers. It is a global class rather than a component
file, and it is the right answer for any display-only chip anywhere in the
system.

## Markup

The inner `<span>` is not optional. The pill's finish overlay sits at
`z-index: 0` and the direct children are lifted above it, so bare text
inside the pill would sit under the gloss.

```html
<span class="tech-tag"><span>Microsoft 365</span></span>

<li class="tech-tag tech-tag--accent">
  <span aria-hidden="true">&check;</span><span>Cloud Migration</span>
</li>
```

## Variants

- `.tech-tag` is the neutral surface at `color-fg-secondary`.
- `.tech-tag--accent` is royal-tinted, at `color-fg-primary`, for a matched
  or active reading.

## What the consumer provides

The label, and a list wrapper if the chips are a list. The pill supplies
padding, pill radius, the Geist 12px label style, bevel and finish.

## Rules

- **Display only.** If it can be clicked or toggled, it is a
  `GlassButton` at size `sm`, not a tech-tag.
- Do not invent `.my-chip` or `.foo-pill`. They will get no gloss in glass
  themes and no grain in neomorphic.
- If you need a new semantic colour, add a variant on `.tech-tag` rather than
  reusing the case-study availability badge, which is scoped to that context.
