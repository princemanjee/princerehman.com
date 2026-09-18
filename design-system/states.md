# State colours

Prism tokenises its palette thoroughly and its states barely at all. Every
value on this page is written as a literal `rgba()` or `oklch()` inside a
component's styles rather than as a token in `tokens.css`. They are collected
here because a consumer reproducing a form or a card needs them, and because
the gap is worth closing.

The consequence of the gap: **none of these follow a generated palette.** A
visitor who switches to the Halloween preset gets Halloween panels with the
same salmon-pink error border, because the error colour is not part of the
palette the engine emits.

## Form validation

| Purpose | Value | Where |
| --- | --- | --- |
| Error border, resting | `rgba(255, 130, 110, 0.65)` | input, textarea, select |
| Error border, focused | `rgba(255, 130, 110, 0.85)` | input, textarea, select |
| Error focus ring | `rgba(255, 130, 110, 0.18)` | 3px ring |
| Error focus glow | `rgba(255, 130, 110, 0.25)` | 24px blur |
| Error message text | `rgba(255, 140, 130, 0.95)` | field helper |
| Required asterisk | `rgba(220, 170, 90, 0.95)` | field label |

The required asterisk is deliberately amber rather than red. An asterisk is
not an error, and colouring it red says something is already wrong before the
visitor has typed anything.

Focus is not a state colour: it uses `accent-royal-bright` from the palette,
as a border, a 3px ring and a 24px glow together. That three-layer treatment
is intentional, making the active control unmistakable without being loud.

## Availability badges

Two semantic variants on the case-study card, each with a light-surface
override because the dark-theme values crush on a pale ground.

**Open source**, glass themes:

```css
color: rgba(180, 220, 200, 0.95);
background: rgba(80, 180, 130, 0.12);
border: 1px solid rgba(80, 180, 130, 0.30);
```

Light and neomorphic:

```css
color: oklch(0.40 0.13 153);
background: oklch(0.65 0.18 150 / 0.18);
border-color: oklch(0.50 0.15 153 / 0.45);
```

**Commercial, preserved**, glass themes:

```css
color: rgba(240, 210, 160, 0.95);
background: rgba(220, 170, 90, 0.12);
border: 1px solid rgba(220, 170, 90, 0.30);
```

Light and neomorphic:

```css
color: oklch(0.42 0.12 75);
background: oklch(0.75 0.14 75 / 0.22);
border-color: oklch(0.55 0.13 75 / 0.45);
```

Note that each override has to be repeated a third time inside the
`prefers-color-scheme: light` query for `data-theme="system"`, because
`system` is implemented as duplicated blocks rather than as an alias. Three
copies of one value is three chances to drift.

The system's own catalog says not to reuse these outside case-study contexts,
and to add a variant on `.tech-tag` instead if a different semantic colour is
needed.

## Disabled and read-only

Uniform across every control, and uncoloured:

```css
:disabled  { opacity: 0.5; cursor: not-allowed; }
:read-only { background: oklch(0 0 0 / 0.10); cursor: default; }
```

On light and neomorphic the read-only ground lightens to
`oklch(0 0 0 / 0.03)`, for the same reason the recess itself lightens: a 10
percent black overlay reads muddy on a pale surface.

## If you tokenise these

Six tokens would cover the whole page: `state-error`, `state-error-subtle`,
`state-warning`, `state-success`, plus the two badge grounds derived from
them. Putting them in `tokens.css` per theme would let the palette engine
emit them, would collapse the three duplicated light-mode overrides into one
definition, and would remove every literal `rgba()` from the component
styles. That is the single clearest improvement available to this system.
