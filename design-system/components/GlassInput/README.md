# GlassInput

The text input, wearing the recessed glass treatment.

This is the inverse of the button's visual language, and deliberately so.
Where a button is lit from above and casts a shadow downward, an input takes
a dark inset at the top so the surface reads as pressed in. A reader should
be able to tell a control from a button with the text blurred out.

## Markup

The shell wrapper is required. An `<input>` cannot host a pseudo-element, so
the shell is what carries the gloss overlay; without it the control is the one
matte thing in a glossy form.

```html
<span class="glass-field-shell">
  <input type="email" name="email" id="email" required autocomplete="email"
         class="glass-input glass-input--md">
</span>
```

## Sizes

| Size | Padding | Font | Radius |
| --- | --- | --- | --- |
| `sm` | 10px 14px | 14px | 12px |
| `md` (default) | 14px 18px | 16px | 14px |
| `lg` | 18px 22px | 17px | 16px |

**The 16px on `md` is not arbitrary.** iOS Safari zooms the viewport when a
control with a font size below 16px takes focus. Use `sm` only where the
input is clearly not the primary interaction, such as a small filter field.

## States

Focus is a three-layer treatment: a royal border, a 3px ring and a 24px glow.
`outline: none` is only ever paired with that replacement.

Error paints the border salmon and intensifies the ring on focus. The message
itself belongs to `GlassField`. Values are in `states.md`.

Disabled drops to 50 percent opacity with `not-allowed`. Read-only darkens
the ground slightly and keeps the default cursor.

## Theme handling

On light and neomorphic the recess overlay lightens from 20 percent black to
5 percent. A 20 percent black overlay reads muddy on a bright ground and
crushes placeholder contrast. The same override is repeated inside the
`prefers-color-scheme: light` query for `data-theme="system"`.

Chrome's yellow autofill background is overridden with a 1000px inset shadow
and a 5000s transition, which is the standard trick and the only way to keep
autofill from breaking the surface.

## What the consumer provides

`name`, and normally an `id` matching the field's label. Also the
`autocomplete` hint and, on mobile, `inputmode`. The component supplies the
surface, the sizes and every state.
