# Grid

The grid primitive. Auto-fit by default, with a fixed-column mode when the
count genuinely matters.

## Markup

Auto-fit, which is the one to reach for first:

```html
<div class="grid grid--auto grid--gap-md" style="--grid-min: 280px">...</div>
```

Fixed columns:

```html
<div class="grid grid--cols-3 grid--gap-lg">...</div>
```

## Auto-fit versus fixed

The auto track is
`repeat(auto-fit, minmax(min(var(--grid-min, 16rem), 100%), 1fr))`. The inner
`min(..., 100%)` is what stops a cell from overflowing a narrow viewport, and
it is why the auto mode needs no media query at all: it reflows on its own at
every width.

Fixed-column grids do need one, and they have it: `cols-2` through `cols-6`
all collapse to a single column below 768px.

Prefer auto-fit. Use a fixed count only where the layout carries meaning,
such as a pair that must stay a pair.

## What the consumer provides

The cells, `--grid-min` when the default 16rem is wrong, and the element type
through `as`, which accepts `div`, `section`, `ul` and `ol`.

## Rules

- Gaps come from the spacing scale, same as Stack.
- Do not put surface treatment on a grid. It is a track definition, nothing
  more. Its cells are usually `GlassPanel` or `CaseStudyCard`.
