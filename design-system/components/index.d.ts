/**
 * Prism component API.
 *
 * These are the prop contracts of the Astro components on
 * princerehman.com, transcribed as TypeScript for documentation. Prism
 * ships no JavaScript bundle: every component is markup plus the CSS in
 * bundle.css, so a consumer on another stack reproduces a component by
 * rendering the class names below. Each component's README gives the
 * markup it expects.
 *
 * Every component also forwards arbitrary attributes (data-*, aria-*, id)
 * to its rendered element unless noted.
 */

/** Panel size. Drives both the corner radius and the internal padding. */
export type PanelSize = "sm" | "md" | "lg" | "xl";

/** Control size. Drives padding, font size and radius together. */
export type ControlSize = "sm" | "md" | "lg";

/** The four spacing-scale steps a layout primitive accepts, plus the rest. */
export type SpaceStep =
  | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

/** Container width step. Each maps to a content-width token. */
export type ContainerSize = "sm" | "md" | "lg" | "xl" | "2xl";

/**
 * The site's universal surface: thick frosted glass with bevel
 * highlights, inset shadows, an outer drop shadow and a royal
 * atmospheric glow. Renders class `glass-panel glass-panel--<size>`.
 */
export interface GlassPanelProps {
  /** Radius and padding step. Default `lg`. */
  size?: PanelSize;
  /** Adds the silver metallic frame and four chrome screws. Use sparingly,
   *  for a feature panel. Default `false`. */
  framed?: boolean;
  /** Applies the size's default internal padding. Set `false` when the
   *  caller manages its own padding. Default `true`. */
  padded?: boolean;
  class?: string;
}

/**
 * The button system. Every clickable, toggleable or focusable rectangular
 * control on the site is one of these. Pass `href` for link semantics
 * (renders an anchor); omit it for button semantics.
 */
export interface GlassButtonProps {
  href?: string;
  /** `primary` royal-lit and always glowing; `secondary` polished glass,
   *  lit on hover (the default); `emerald` the theme's own alternate
   *  accent; `oz` the universal alternate, distinct in every palette. */
  variant?: "primary" | "secondary" | "emerald" | "oz";
  size?: ControlSize;
  /** Ignored when `href` is set. Default `button`. */
  type?: "button" | "submit" | "reset";
  class?: string;
}

/**
 * Form field wrapper: label, slotted control, helper text and error
 * display. The label is bound to the control through `htmlFor` and the
 * control's `id`; error text carries role="alert".
 */
export interface GlassFieldProps {
  label: string;
  /** Must match the id of the control placed in the slot. */
  htmlFor: string;
  /** Renders the amber asterisk. Also set `required` on the control. */
  required?: boolean;
  /** When present the field is in its error state and this text replaces
   *  the helper text. */
  error?: string;
  helperText?: string;
  class?: string;
}

/** Text-based input with the recessed glass treatment. */
export interface GlassInputProps {
  type?: "text" | "email" | "tel" | "url" | "number" | "search" | "password";
  name: string;
  /** Defaults to `name`. */
  id?: string;
  value?: string | number;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  /** Paints the error border. The message itself lives on GlassField. */
  hasError?: boolean;
  /** `md` is 16px, which stops iOS Safari from zooming on focus. Use `sm`
   *  only where the input is not the primary interaction. Default `md`. */
  size?: ControlSize;
  autocomplete?: string;
  inputmode?: "text" | "email" | "tel" | "url" | "numeric" | "decimal" | "search";
  pattern?: string;
  minlength?: number;
  maxlength?: number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  ariaDescribedBy?: string;
  class?: string;
}

/** Multi-line input. Same recess and focus treatment as GlassInput. */
export interface GlassTextareaProps {
  name: string;
  id?: string;
  value?: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  hasError?: boolean;
  cols?: number;
  /** Default `vertical`. */
  resize?: "none" | "vertical" | "horizontal" | "both";
  minlength?: number;
  maxlength?: number;
  autocomplete?: string;
  ariaDescribedBy?: string;
  class?: string;
}

/** Native select with the platform chrome removed and a custom caret. */
export interface GlassSelectProps {
  name: string;
  id?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  value?: string;
  /** Rendered as a disabled first option; dims the control while shown. */
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  hasError?: boolean;
  size?: ControlSize;
  ariaDescribedBy?: string;
  class?: string;
}

/** Centred max-width wrapper with the standard side gutter. */
export interface ContainerProps {
  /** Default `xl`. */
  size?: ContainerSize;
  /** Element to render. Default `div`. */
  as?: "div" | "section" | "article" | "main" | "header" | "footer";
  class?: string;
}

/** Flex layout with a token-driven gap. Replaces every hand-rolled flex div. */
export interface StackProps {
  /** Default `vertical`. */
  direction?: "vertical" | "horizontal";
  gap?: SpaceStep;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  wrap?: boolean;
  as?: "div" | "section" | "article" | "ul" | "ol" | "nav" | "header" | "footer";
  class?: string;
}

/** Grid. Auto-fit by default; pass `cols` for a fixed count. */
export interface GridProps {
  /** Fixed column count. Collapses to one column below 768px. Omit for
   *  the auto-fit track. */
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Minimum cell width for the auto-fit track. Default `16rem`. */
  min?: string;
  gap?: SpaceStep;
  as?: "div" | "section" | "ul" | "ol";
  class?: string;
}

/** Page-level identity lockup: the hero orb beside the wordmark, with an
 *  optional page title and meta line. Matches the social-card composition,
 *  so a visitor arriving from a shared link sees continuity. */
export interface PageHeaderProps {
  pageTitle?: string;
  meta?: string;
}

/** The logo orb: a polished glass medallion holding an embossed chevron.
 *  Requires the prism-embossed-pronounced SVG filter in the document. */
export interface BrandMarkProps {
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  class?: string;
  /** Default "P. R. Manjee brand mark". */
  ariaLabel?: string;
}

/** The wordmark. Brand-protected: family, weight, tracking and colour
 *  carry !important. Requires the prism-polished SVG filters. */
export interface BrandNameProps {
  /** `full` "P. R. Manjee", `short` "Manjee", `initials` "PRM". */
  variant?: "full" | "short" | "initials";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  inline?: boolean;
  as?: "span" | "h1" | "h2" | "div";
}

/** Stat and metric callout inside a glass panel. Two to four facts. */
export interface Fact {
  label: string;
  /** An array renders as a comma-separated inline list. */
  value: string | string[];
}

export interface FactsPanelProps {
  facts: Fact[];
  title?: string;
}

/** Whether the work behind a case study can be shown. Drives the badge. */
export type CaseStudyAvailability = "open-source" | "commercial-preserved";

/**
 * The record a case study is rendered from. The card reads a subset; the
 * full case-study page reads all of it. Data-driven from a single module,
 * so the card and the page can never disagree.
 */
export interface CaseStudyData {
  slug: string;
  title: string;
  tagline: string;
  briefDescription: string;
  problem: string;
  approach: string;
  status: string;
  /** Rendered as tech-tag chips; the card truncates to six. */
  techStack: string[];
  repoUrl?: string;
  availability: CaseStudyAvailability;
  navOrder: number;
  features?: unknown[];
  techDecisions?: Array<{ choice: string; rationale: string }>;
  role?: { description: string; timeframe: string };
  architectureDiagramUrl?: string;
}

/** Overview card for one case study. The whole surface is the link. */
export interface CaseStudyCardProps {
  caseStudy: CaseStudyData;
}

/**
 * The floating navigation pill. Not a component with props in the source
 * but a composition: a `nav-bar` pill holding `nav-item` links, one of
 * which carries `nav-item--active`. Documented here for consumers
 * reproducing the chrome.
 */
export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
  /** Items with children render a caret and a dropdown panel. */
  children?: NavItem[];
}
