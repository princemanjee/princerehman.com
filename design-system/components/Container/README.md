# Container

The centred max-width wrapper. It is the only thing in the system that should
decide how wide content runs.

## Markup

```html
<div class="container container--xl">...</div>
```

## Sizes

Each maps to a `content-width` token, so widening "the page" is one token
edit rather than a hunt through a dozen files.

| Size | Token | Width |
| --- | --- | --- |
| `sm` | `content-width-sm` | 768px |
| `md` | `content-width-md` | 960px |
| `lg` | `content-width-lg` | 1232px |
| `xl` | `content-width-xl` | 1440px |
| `2xl` | `content-width-2xl` | 1728px |

The side gutter is `space-lg`, dropping to `space-md` below 600px.

## Layout width is not reading width

These govern how wide a **layout** may run. A paragraph inside a container
still caps on a character measure, because past roughly 75 characters a line
gets harder to read, not better. Widening the container never widens the
prose.

## What the consumer provides

The content, and the element type through `as` when a `<section>` or `<main>`
is the right semantic. The container supplies width, centring and gutter,
and nothing else.

## Note

The repository's own component catalog documents this as taking
`md | lg | xl | full`. The component does not have a `full` size and does have
`sm` and `2xl`. The values above are the code's.
