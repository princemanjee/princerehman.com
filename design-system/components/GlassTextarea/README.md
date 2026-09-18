# GlassTextarea

The multi-line input. Same recessed ground, same border, same three-layer
focus and the same error treatment as `GlassInput`, at a fixed 16px with a
120px minimum height.

## Markup

```html
<textarea name="message" id="message" rows="5"
          class="glass-textarea glass-textarea--resize-vertical"></textarea>
```

## Resize

`none`, `vertical` (the default), `horizontal` or `both`, as a modifier
class. Vertical is the default for a reason: horizontal resize lets a visitor
drag the control out of its column and break the layout around it.

## Differences from GlassInput

- One size only. There is no `sm` or `lg`; the padding is 14px 18px and the
  font is 16px, matching the input's `md`.
- `line-height` is 1.5 rather than inherited, because a multi-line control
  needs tighter leading than body copy to stay compact.
- `min-height: 120px` and `box-sizing: border-box`, so it cannot collapse and
  cannot break out of its container.
- No shell wrapper in the source. A `<textarea>` is a replaced element like
  an input, so it does not carry the gloss; unlike the input it is not
  wrapped, which means the multi-line control is slightly less glossy than the
  single-line one next to it. Worth knowing if you are matching them closely.

## What the consumer provides

`name`, `id`, and `rows` for the starting height. The component supplies the
surface and the states.
