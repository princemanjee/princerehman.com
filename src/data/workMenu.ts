/**
 * Groups of links for the Work menu in Nav.astro and MobileNav.astro.
 *
 * Recent projects come from projects.ts, so a new project there appears
 * in the menu without editing this file. Each project links to its page
 * on this site when it has one, otherwise to its own homepage. Libraries,
 * research and writing are listed here because they are not project cards.
 *
 * Case studies are not included: both navs read them from caseStudies.ts.
 */

import { projectsByOrder, projectPagePath } from "./projects";

export interface WorkMenuLink {
  label: string;
  /** Short second line shown under the label in the desktop menu. */
  meta: string;
  href: string;
  /** True when href leaves this site. */
  external: boolean;
}

export interface WorkMenuGroup {
  heading: string;
  /** Optional link for the heading itself. */
  headingHref?: string;
  links: WorkMenuLink[];
}

const projectLinks: WorkMenuLink[] = projectsByOrder.map((p) => {
  const page = projectPagePath(p);
  return {
    label: p.name,
    meta: p.kind,
    href: page ?? (p.homepageUrl as string),
    external: !page,
  };
});

export const workMenuGroups: WorkMenuGroup[] = [
  { heading: "Recent projects", headingHref: "/work#projects", links: projectLinks },
  {
    heading: "Libraries",
    links: [
      {
        label: "Engineered Prompt Library",
        meta: "Prompt and context engineering archive",
        href: "https://github.com/princemanjee/EngineeredPromptLibrary",
        external: true,
      },
      {
        label: "EPL Claude Skills",
        meta: "226 persona skills as a Claude plugin",
        href: "https://github.com/princemanjee/EPL-ClaudeSkillsPlugin",
        external: true,
      },
    ],
  },
  {
    heading: "Research",
    links: [
      {
        label: "Photonic Computing",
        meta: "Research paper, April 2026",
        href: "https://cv.princerehman.com/PhotonicComputing/",
        external: true,
      },
      {
        label: "The Panopticon Paradigm",
        meta: "Research paper, February 2026",
        href: "https://cv.princerehman.com/PanopticonParadigm/",
        external: true,
      },
      {
        label: "Reasoning Strategies for AI Decision Making",
        meta: "Practical guide, December 2025",
        href: "https://cv.princerehman.com/EngineeredPromptLibrary/",
        external: true,
      },
    ],
  },
  {
    heading: "Writing",
    links: [
      {
        label: "Substack",
        meta: "All research papers, published",
        href: "https://princerehman.substack.com",
        external: true,
      },
      {
        label: "Poetry",
        meta: "Prince's Prose",
        href: "https://cv.princerehman.com/Poetry/",
        external: true,
      },
    ],
  },
];
