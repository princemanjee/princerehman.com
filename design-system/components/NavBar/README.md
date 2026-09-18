# NavBar

The site navigation: a floating glass pill, not a full-width strip. It is
page chrome rather than a component with props, and it is documented here so
a consumer reproducing the system's navigation gets the details right.

## Markup

```html
<nav class="nav-bar">
  <a href="/" class="nav-item nav-item--active">Home</a>
  <a href="/about" class="nav-item">About</a>
  <span class="nav-item">Work
    <svg class="nav-caret" viewBox="0 0 11 7" aria-hidden="true">...</svg>
  </span>
</nav>
```

## The details that matter

**Active reads exactly like a primary button.** The active pill takes the
same royal gradient from `-bright` through the base to `-deep`, the same
white text and text shadow, the same lit glow. That is intentional: "you are
here" and "this is the primary action" use one visual language, so a visitor
only has to learn it once.

**The bar's blur is stronger than a panel's**, 16px at 160 percent against a
panel's themed 8 to 12px. It floats over scrolling content rather than
sitting in the page, so it needs to occlude more.

**Nav items are 5px by 30px.** That is a wide, shallow pill, which is what
lets a row of them read as one object rather than as separate buttons.

**The caret rotates 180 degrees** when its dropdown opens, on hover or
`focus-within`. The `focus-within` half is what makes the dropdown reachable
by keyboard, and it is easy to drop when reimplementing this.

## Paired with MobileNav

Below the desktop breakpoint the bar is replaced by a disc trigger and a full
glass panel overlay. The two read their links from the same data, but a new
top-level page has to be added in both places, or the navigation quietly
disagrees with itself between breakpoints.

## Rules

- The dropdown menu is a floating surface and uses `--surface-popover`, the
  active theme's `bg-2` at 95 percent, so content does not bleed through it.
- The bar, its dropdown and the mobile panel all carry the full panel finish,
  gloss in glass themes and grain in neomorphic.
