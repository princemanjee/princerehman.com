# Brand filters

The wordmark and the orb get their polished, physically-lit look from four
SVG filters, defined once in the site's base layout inside a zero-size
`<svg>` and referenced by `filter: url(#id)`. Without these in the document,
`BrandName` renders as flat coloured text and `BrandMark` as a flat chevron.

Each filter blurs the source alpha into a rounded height map, runs
`feSpecularLighting` with a point light over it to produce a real specular
highlight, masks the result back to the glyph, and merges it over the
original. The differences between them are the surface scale, the specular
constant and exponent, the lighting colour and where the light sits.

Drop this into any document that uses the brand components:

```html
<svg style="position:absolute;width:0;height:0;pointer-events:none" aria-hidden="true">
  <defs>
    <!-- Canonical wordmark treatment. Smooth rounded specular bevel. -->
    <filter id="prism-polished" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="5" specularConstant="1.6"
        specularExponent="30" lighting-color="#ffffff" result="specular">
        <fePointLight x="-100" y="-200" z="350" />
      </feSpecularLighting>
      <feComposite in="specular" in2="SourceAlpha" operator="in" result="masked" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="masked" /></feMerge>
    </filter>

    <!-- Small wordmark on a PALE ground. Pale steel-blue light, gentler
         bevel, tighter highlight, light centred above. At small sizes a
         white specular would cover most of each glyph and wash the
         wordmark out. -->
    <filter id="prism-polished-small" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="2.5" specularConstant="0.85"
        specularExponent="48" lighting-color="#d8e4f4" result="specular">
        <fePointLight x="0" y="-40" z="320" />
      </feSpecularLighting>
      <feComposite in="specular" in2="SourceAlpha" operator="in" result="masked" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="masked" /></feMerge>
    </filter>

    <!-- Small wordmark on a DARK ground. Pure white light and a stronger
         specular, so the bevel still reads. -->
    <filter id="prism-polished-small-bright" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="3.5" specularConstant="1.4"
        specularExponent="32" lighting-color="#ffffff" result="specular">
        <fePointLight x="-40" y="-80" z="300" />
      </feSpecularLighting>
      <feComposite in="specular" in2="SourceAlpha" operator="in" result="masked" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="masked" /></feMerge>
    </filter>

    <!-- The orb chevron ONLY. Doubled surface scale plus a secondary cool
         fill light for dimensional form. Never apply this to text. -->
    <filter id="prism-embossed-pronounced" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="12" specularConstant="2.5"
        specularExponent="20" lighting-color="#ffffff" result="specKey">
        <fePointLight x="-60" y="-150" z="220" />
      </feSpecularLighting>
      <feComposite in="specKey" in2="SourceAlpha" operator="in" result="keyMasked" />
      <feSpecularLighting in="blur" surfaceScale="8" specularConstant="0.9"
        specularExponent="30" lighting-color="#b8c8e0" result="specFill">
        <fePointLight x="120" y="200" z="160" />
      </feSpecularLighting>
      <feComposite in="specFill" in2="SourceAlpha" operator="in" result="fillMasked" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="fillMasked" />
        <feMergeNode in="keyMasked" />
      </feMerge>
    </filter>
  </defs>
</svg>
```

## Which to use where

| Context | Filter |
| --- | --- |
| Wordmark at sm, md, lg, xl | `prism-polished` |
| Wordmark at xs on a pale ground | `prism-polished-small` |
| Wordmark at xs on a dark ground | `prism-polished-small-bright` |
| The orb chevron | `prism-embossed-pronounced` |

The xs choice is not made by the component. The theme sets
`--brand-filter-xs` to the right variant, and the component reads it, so the
footer wordmark picks the correct one automatically. A surface with a
hardcoded ground that does not match the active theme, such as the mobile nav
panel, overrides that variable locally.

`prism-embossed-pronounced` is reserved for the chevron. Applying it to text
is an explicit rule violation: at surface scale 12 it turns letterforms into
chrome sculpture.
