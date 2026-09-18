# GlassButton

The button system. Every clickable, toggleable or focusable rectangular
control on the site is one of these, with no exceptions.

Skeuomorphic by design: the button rises four pixels and grows six percent on
hover, then snaps to 92 percent on press, faster than it rose. The press
transition runs at 100ms so a click feels like a click.

## Markup

```html
<button class="glass-btn glass-btn--primary glass-btn--md">Send message</button>
<a href="/work" class="glass-btn glass-btn--secondary glass-btn--sm">See the work</a>
```

Pass `href` when link semantics matter and it renders an anchor. Omit it and
it renders a button. That choice is about semantics, not appearance: both
look identical.

## Variants

| Variant | Reading | Use |
| --- | --- | --- |
| `primary` | Royal blue, lit, always glowing | The page's one main action |
| `secondary` | Polished glass, lit on hover | The default. Every supporting action |
| `emerald` | The active theme's own second accent | A high-stakes action that must break out |
| `oz` | The universal alternate, distinct in every palette | A CTA that must stay distinct even under a generated palette |

Primary glows continuously because it should draw the eye continuously.
Secondary earns its glow on hover. That difference is the whole hierarchy.

The difference between `emerald` and `oz` matters: emerald follows the active
theme's secondary accent, so under a green-keyed palette it stops standing
out. Oz is driven by `--oz-color`, which the runtime flips to ruby when the
base hue falls in the green band, so it is always distinct. If you need
"different from whatever the visitor picked", use `oz`.

## Sizes

| Size | Font | Padding | Radius |
| --- | --- | --- | --- |
| `sm` | 13px | 12px 22px | 18px |
| `md` (default) | 15px | 18px 36px | 24px |
| `lg` | 17px | 22px 44px | 28px |

## Interactive chips

Prism has no separate chip component. A toggleable filter chip is a
`glass-btn glass-btn--sm`, carrying `glass-btn--primary` when active and
`glass-btn--secondary` when not, with the state also on `aria-pressed`. Do not
invent a `--active` modifier class.

## What the consumer provides

The label and the behaviour. For a toggle, also the `aria-pressed` state. The
component supplies surface, size and the motion.

## Rules

- Never write a bespoke button class. It will get no gloss.
- The lift and the press stay under `prefers-reduced-motion`; only the
  transition shortens, to 60ms. They are treated as part of the control, not
  as decoration.
- The button finish is a top sheen only, never the diagonal streak the panels
  get, because the label is bare text and a streak across a word hurts
  legibility.
