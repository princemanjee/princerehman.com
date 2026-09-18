# GlassSelect

The native select with the platform chrome removed and a custom caret drawn
in its place. It keeps the native `<select>` underneath, so the open dropdown
stays the operating system's own, which is the right call on mobile.

## Markup

The caret is a sibling of the select, not a child, because a `<select>` can
have no rendered children other than options. It is positioned by the
wrapper.

```html
<div class="glass-select-wrapper">
  <select name="topic" id="topic" class="glass-select glass-select--md">
    <option value="" disabled selected>Choose a topic</option>
    <option value="arch">Solution architecture</option>
  </select>
  <svg class="glass-select-caret" viewBox="0 0 12 8" aria-hidden="true">
    <path d="M1 1 L6 6 L11 1" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</div>
```

## Sizes

Same three steps as `GlassInput`, with extra right padding to clear the
caret: 38px on `sm`, 44px on `md`, 50px on `lg`. The caret's own right offset
shifts to match.

## The placeholder

A placeholder is rendered as a disabled first option. While it is the
selected one, the control carries `glass-select--placeholder-shown`, which
dims the displayed text to `color-fg-muted` so it reads as a prompt rather
than as a chosen value.

## What is and is not styleable

Options take `background: var(--bg-2)` and `color: var(--color-fg-primary)`
so the dropdown does not flash white when it opens. Beyond that the open list
is drawn by the operating system on mobile and by the browser on desktop, and
is not worth fighting.

## What the consumer provides

`name`, `id` and the options. The component supplies the surface, the caret
and the states.

## Rules

- The caret shifts to `accent-royal-bright` when the select has focus, so the
  focus affordance is carried by two things rather than by the ring alone.
- `appearance: none` is set on all three vendor prefixes. Dropping the
  `-moz-appearance` line brings the Firefox arrow back next to the custom one.
