# Stack

Flex layout with a token-driven gap. It exists to replace every hand-rolled
`<div style="display:flex; gap:1rem">` in the system, which is how gaps drift
off the spacing scale.

## Markup

```html
<div class="stack stack--vertical stack--gap-md">...</div>
<div class="stack stack--horizontal stack--gap-sm stack--wrap">...</div>
```

## Modifiers

- Direction: `stack--vertical` (the default) or `stack--horizontal`
- Gap: `stack--gap-` plus any spacing step from `2xs` to `4xl`
- Align: `start`, `center`, `end`, `stretch`, `baseline`
- Justify: `start`, `center`, `end`, `between`, `around`, `evenly`
- `stack--wrap` for `flex-wrap: wrap`

Every gap is a spacing token. There is no escape hatch, and that is the
point.

## What the consumer provides

The children and the element type through `as`, which accepts `div`,
`section`, `article`, `ul`, `ol`, `nav`, `header` and `footer`. Reach for the
right one: a stack of links is usually a `<ul>`.

## Rules

- Use Stack for spacing between siblings rather than margins on the siblings
  themselves. A child with its own margin cannot be reused at a different
  rhythm.
- A horizontal stack that holds chips or buttons almost always wants `wrap`.
