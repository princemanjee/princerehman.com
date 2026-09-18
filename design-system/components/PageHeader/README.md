# PageHeader

The page-level identity lockup: the orb at hero size beside the wordmark,
with an optional page title and meta line beneath.

Its composition deliberately matches the social card image, so a visitor
arriving from a shared link sees the same arrangement on the page they land
on as they saw in the preview.

## Markup

```html
<header class="page-header">
  <div class="page-header-lockup">
    <span class="brand-mark brand-mark--hero" role="img" aria-label="P. R. Manjee">
      <svg class="brand-mark-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path class="brand-mark-chevron" d="M 34 20 L 70 50 L 34 80" />
      </svg>
    </span>
    <div class="page-header-text">
      <a href="/" class="page-header-home-link" aria-label="Back to home">
        <span class="brand-name brand-name--xl">P. R. Manjee</span>
      </a>
      <div class="page-header-title">Selected work</div>
      <div class="page-header-meta">One line of positioning.</div>
    </div>
  </div>
</header>
```

## Where it goes

At the top of every content page below the nav: About, Work, and anything
else that needs a brand-anchored header. The home page has its own hero
composition and does not use this.

## Details

- The wordmark is wrapped in an anchor back to home, with no underline and no
  colour shift, so the brand treatment stays exactly as designed and only the
  cursor changes. The anchor carries its own `aria-label` because the
  wordmark alone is not a description of a destination.
- The page title is display serif at `text-2xl` and `color-fg-secondary`:
  smaller than the wordmark, larger than the meta, and deliberately quieter
  than the wordmark so it cannot outweigh it.
- The meta line caps at 56ch. That is a reading measure, not a layout one,
  and it does not grow when the page does.
- Below 768px the lockup stacks, the gap drops from 56px to 32px, and the
  title steps down to `text-xl`.

## What the consumer provides

The page title and the meta line. Both are optional; with neither, this is
just the lockup.
