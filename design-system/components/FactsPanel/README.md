# FactsPanel

A structured facts list inside a glass panel. Built for the right column of a
two-column content page: an at-a-glance block of label and value pairs beside
the prose.

## Markup

It is a `GlassPanel` at size `md` with its default padding turned off, so the
panel's own `space-xl` applies instead.

```html
<div class="glass-panel glass-panel--md facts-panel">
  <h3 class="facts-panel-title">At a glance</h3>
  <dl class="facts-list">
    <div class="fact-row">
      <dt class="fact-label">Based in</dt>
      <dd class="fact-value">Ontario, Canada</dd>
    </div>
  </dl>
</div>
```

A definition list is the right element here, and the `<div>` wrapper around
each `dt` and `dd` pair is valid inside a `<dl>`.

## Why the label sits above the value

A horizontal label-colon-value layout only works when values are a consistent
length. These are not: one fact is a single word, the next is a
comma-separated list of six industries. Stacking them keeps the block
readable no matter what goes in it.

An array value renders as a comma-separated inline list.

## What the consumer provides

The facts, and the title when the block needs one. Omit the title for a more
compact block.

## Rules

- Two to four facts. This is a callout, not a table. Past four it stops
  scanning and should become a list or a real table.
- Labels are uppercase Geist at `text-xs` with `tracking-widest`, sitting at
  `color-fg-muted`. The value is body Inter at `text-base` and
  `color-fg-secondary`, so the value is always louder than its label.
- The title rule is `glass-border`, the same hairline the rest of the system
  divides with.
