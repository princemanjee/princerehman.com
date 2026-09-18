# CaseStudyCard

The overview card for one case study. The entire surface is the link, and it
lifts four pixels on hover with the brand glow coming up underneath.

## Markup

```html
<a href="/work/fieldforce" class="case-study-card"
   aria-label="Read the FieldForce case study">
  <header class="case-study-card-header">
    <div class="case-study-card-title-row">
      <h2 class="case-study-card-title">FieldForce</h2>
      <span class="case-study-card-availability
                   case-study-card-availability--open-source">Open source</span>
    </div>
    <p class="case-study-card-tagline">...</p>
  </header>
  <p class="case-study-card-description">...</p>
  <div class="case-study-card-tech">
    <ul class="case-study-card-tech-list">
      <li class="case-study-card-tech-tag">Android</li>
      <li class="case-study-card-tech-more">+3 more</li>
    </ul>
  </div>
  <footer class="case-study-card-footer">
    <span class="case-study-card-cta">Read case study
      <svg viewBox="0 0 16 12" class="case-study-card-cta-arrow" aria-hidden="true">
        <path d="M1 6 L14 6 M9 1 L14 6 L9 11" stroke="currentColor"
              stroke-width="1.5" fill="none"
              stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
  </footer>
</a>
```

## Data driven

The card takes a whole case-study record rather than loose props, and the
full case-study page reads the same record. That is deliberate: the card and
the page cannot disagree about a project, because there is one source for
both.

## Details worth keeping

- **The tech list truncates at six** and shows `+N more` in italic muted.
  A card with eleven chips stops being a card.
- **The card's chips are not `.tech-tag`.** They are
  `.case-study-card-tech-tag` at 11px, one step smaller and quieter than the
  system's display pill, because inside a card the chips are supporting
  detail rather than content.
- **The CTA gap animates, not the arrow.** On hover the gap between the label
  and the arrow grows from 8px to 12px, so the arrow appears to slide out as
  the card lifts. One property, no transform.
- **The whole anchor carries an `aria-label`**, because the visible link text
  is only "Read case study" and would be identical on every card in the grid.

## Availability badge

Two semantic variants, `--open-source` in emerald and
`--commercial-preserved` in amber, each with a light-surface override. Values
are in `states.md`. Do not reuse the badge outside case-study contexts; add a
variant on `.tech-tag` instead.

## What the consumer provides

The record. The card supplies everything else, including its own lift.
