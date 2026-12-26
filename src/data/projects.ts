/**
 * Recent projects shown in the "Recent projects" section of /work and,
 * for projects that have no homepage of their own, on a project page at
 * /work/projects/<slug>.
 *
 * Rules this data follows (see docs/content-model.md):
 *   - repoUrl is set ONLY when the GitHub repository is public. A private
 *     repo (ApexNull Racing's wipEout) gets no GitHub link anywhere.
 *   - homepageUrl is the project's own site when it has one. A project
 *     without one carries a `page` block instead, and the dynamic route
 *     src/pages/work/projects/[slug].astro builds its page from it.
 *   - A project has a homepageUrl, a page, or both; never neither (the
 *     card would have nowhere to send the reader). projects.test.ts
 *     checks this.
 *
 * Case studies (the long-form problem/approach/status write-ups) live in
 * caseStudies.ts and are separate from this list.
 */

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectSection {
  heading: string;
  /** Paragraphs separated by a blank line. */
  body: string;
}

export interface ProjectPage {
  /** One-line summary under the page title. */
  tagline: string;
  /** Longer write-up, rendered in order. */
  sections: ProjectSection[];
  /** Short "what it does" bullets. */
  highlights?: string[];
  /** Plain-language status line. */
  status: string;
  techStack: string[];
  screenshots?: ProjectScreenshot[];
}

export interface Project {
  slug: string;
  name: string;
  /** Short category label shown above the card title. */
  kind: string;
  /** One paragraph, in the site's voice. */
  description: string;
  /** Public GitHub repository. Omit for private repositories. */
  repoUrl?: string;
  /** The project's own homepage, when it has one. */
  homepageUrl?: string;
  /** Page content for projects without a homepage of their own. */
  page?: ProjectPage;
  order: number;
}

export const projects: Project[] = [
  {
    slug: "apexnull",
    name: "ApexNull Racing",
    kind: "Game",
    description:
      "An original anti-gravity combat racer, built with a coding agent one generation at a time. Four generations of rules ship in one build on a single deterministic simulation core, from a harsh-walled origin series to a modern ruleset with boost, survival mode and a full post-processing stack. It has online multiplayer for up to eight pilots, AI opponents at five difficulty tiers, generated and validated circuits including loops and closed pipes, and a browser build that runs as a Discord Activity. The source is private, so this page is the public record of it.",
    page: {
      tagline:
        "An original anti-gravity combat racer: four generations of rules, one deterministic simulation, online races for eight pilots.",
      sections: [
        {
          heading: "What it is",
          body: `ApexNull Racing (working title APEX NULL) is an anti-gravity combat racer built in Godot 4 with a coding agent, one generation at a time. Every team, track, pilot and piece of art is original. The game's teams, Aurel Dynamics, Korvane Heavy, Sable Union and Tessel Works, each have their own handling archetype, from an agile craft that forgives new pilots to a heavy craft built for straight-line speed.

All four generations ship in one build. The title screen's GENERATION switch picks a ruleset file, and every rule difference comes from those files rather than from separate code paths: Gen 1 has digital steering and walls that nearly stop you dead; Gen 2 softens the walls, adds shield energy that eliminates you at zero, a recharge lane and time trial; Gen 3 adds analog input, the Zenith speed class and an elimination-scored combat mode; Gen 4 adds a rechargeable boost, a speed-escalation survival mode, attract mode and a post-processing stack with emissive track lines, bloom, velocity blur and colour grading.`,
        },
        {
          heading: "How it is built",
          body: `The simulation is a pure core, separate from the Godot scenes that draw it, and it is deterministic: the same inputs give the same race bit for bit. That is what makes the rest possible. Golden replays and hashes catch any drift in a change, the online client predicts its own craft and reconciles against the server, and a performance change can be proved to leave the simulation untouched.

Circuits come from two tools: a generator that builds a closed circuit from a seed, curvature and jump settings, and an authoring tool for 3D sections, where magnetic track carries the craft through loops, corkscrews and a closed pipe it can ride round to the ceiling. A validator checks every circuit for corner radius, overlap, gradient and pad placement before it ships. The AI is tuned against a 1,000-lap telemetry report, and its difficulty tiers are measured against a target pace rather than guessed.

Online play runs over UDP on the desktop and WebSockets in the browser, with delta snapshots that send only what changed. A lobby runs many races at once, each in its own server process or container, and fills empty places with AI pilots. Continuous integration runs locally, not on GitHub: a pre-push gate checks determinism, golden hashes and golden replays before anything leaves the machine.`,
        },
      ],
      highlights: [
        "Four generations of rules in one build, switched from the title screen.",
        "Deterministic simulation core with golden replays and hash checks on every push.",
        "Online races for up to eight pilots, with AI filling the empty places.",
        "Five AI difficulty tiers, each measured against a target pace.",
        "Generated and hand-authored circuits, including loops, corkscrews and a closed pipe.",
        "Browser build that runs inside Discord as an Activity.",
        "Procedurally composed score, engine loops and sound cues.",
      ],
      status:
        "Milestones 0 to 7 delivered: all four generations are playable from one build, with tooling and local CI. The Discord Activity build is in progress, and a packaged release export is still to come. The repository is private.",
      techStack: [
        "Godot 4.7",
        "GDScript",
        "Python",
        "WebSockets",
        "UDP netcode",
        "Docker",
        "Caddy",
        "Supabase",
        "Discord Embedded App SDK",
      ],
      screenshots: [
        {
          src: "/images/projects/apexnull/racing.webp",
          alt: "A yellow anti-gravity racing craft banks into a curve on a checkered track lined with orange and white barriers, a neon city skyline behind it.",
          caption: "Gen 4 race in the browser build, graphics on LOW with the performance readout on.",
        },
        {
          src: "/images/projects/apexnull/eliminated.webp",
          alt: "Race HUD showing the banner 'Eliminated, shield energy depleted' over the track, with position, lap and standings panels.",
          caption: "Shield energy at zero eliminates the craft from the race.",
        },
        {
          src: "/images/projects/apexnull/results.webp",
          alt: "Results table listing four pilots with their teams, total times and best laps.",
          caption: "The results screen after a race.",
        },
      ],
    },
    order: 1,
  },
  {
    slug: "fleetcommand",
    name: "FleetCommand",
    kind: "Multi-agent orchestration",
    description:
      "A command structure for running many coding agents at once without losing track of them. It maps agile delivery onto a fleet hierarchy: epics and features become planets and stations, sprints become ships, tasks go to commanders and atomic work items to fighter sub-agents. You talk to a single First Mate, which dispatches the rest across Windows, macOS and Linux, keeps each task in its own git worktree, and routes each rank to the inference tier it actually needs.",
    repoUrl: "https://github.com/princemanjee/FleetCommand",
    homepageUrl: "http://cv.princerehman.com/FleetCommand/",
    order: 2,
  },
  {
    slug: "design-systems",
    name: "Design Systems",
    kind: "Design systems library",
    description:
      "A library of complete design systems, each one packaged to download and drop into a project: Prism, the system this site is built on, alongside Glass, Aurora Mesh, Neomorphic, Claymorphic, Neo Brutalist, Cyberpunk, Terminal, Dark Luxury, Soft Luxe, Organic, Hyperreal 3D, Chicago 2026 and a branded Prism example. The companion site lets you browse them side by side and download the one you want.",
    repoUrl: "https://github.com/princemanjee/Design-Systems",
    homepageUrl: "http://cv.princerehman.com/Design-Systems/",
    order: 3,
  },
  {
    slug: "element-snip",
    name: "Element Snip",
    kind: "Browser extension",
    description:
      "A Chrome extension that hides the parts of a page you never want to see again: banners, sticky footers, ad bars. Click an element to hide it and it stays hidden on every future visit to that site, and every hide can be undone. It writes a CSS rule rather than deleting anything, so hidden items never flash in on load, and it picks selectors that survive reloads even on sites with build-hashed class names. Nothing leaves your browser.",
    repoUrl: "https://github.com/princemanjee/element-snip-Chrome-Extention",
    page: {
      tagline:
        "Click a banner to hide it for good, on every visit to that site, with every hide undoable.",
      sections: [
        {
          heading: "What it does",
          body: `Element Snip is a Chrome extension (it also runs in Edge and Brave) for hiding page elements you are tired of seeing. Start the picker from the toolbar or with Alt+Shift+H, hover to outline an element, and click to hide it. Up and Down grow or shrink the outline to the parent or child, so a whole banner box can be taken out in one click rather than piece by piece. Clicks made while picking never reach the page.

Nothing is final. Each hide shows an Undo button for a few seconds, and the popup lists every hidden item on the current site with when it was hidden and whether it is on this page. Peek shows an item for four seconds with a dashed outline so you can tell what it was, Restore brings it back for good, and a pause switch turns a site's rules off without deleting them when a page stops working and you want to check whether a hidden item is the cause.`,
        },
        {
          heading: "How it works",
          body: `Hiding adds a display: none rule for that element, saved per site in the extension's local storage and applied at page start, so hidden items do not flash in. Nothing is sent anywhere.

The hard part is choosing selectors that still match on the next visit. Numbered ad IDs such as div-gpt-ad-1787074769106-0 become a prefix match, and build-hashed class names keep only their stable parts. If a site redesigns and a rule stops matching, the popup marks it as not on this page rather than failing silently. A backup can be exported and imported, and an import merges with what is there rather than overwriting it.`,
        },
      ],
      highlights: [
        "Hide any element with a click; the hide persists per site.",
        "Undo, Peek and Restore for every hidden item.",
        "Selectors built to survive reloads and hashed class names.",
        "Pause one site or every site without losing rules.",
        "Export and merge-import backups.",
        "Runs entirely in the browser; nothing is sent anywhere.",
      ],
      status:
        "Version 1.0.0, Manifest V3. Installs unpacked from the repository. It hides elements rather than blocking ad requests, and Chrome does not let extensions run on its own settings pages or the Web Store.",
      techStack: ["Chrome Extensions Manifest V3", "JavaScript", "CSS"],
    },
    order: 4,
  },
  {
    slug: "takedown",
    name: "TakeDown",
    kind: "Content protection tool",
    description:
      "A free, private kit for getting leaked, stolen or non-consensual content taken down. Pick what happened, answer a few questions, and it writes the exact notice to send, as a PDF or as text: DMCA notices to the site and its host, TAKE IT DOWN Act removal requests with their 48-hour clock, Google Search removal text, consent withdrawal, impersonation and account deletion requests. It then lists where to send each one, in order. Everything runs in the browser, so nothing typed into it is sent anywhere.",
    repoUrl: "https://github.com/princemanjee/TakeDown",
    homepageUrl: "https://cv.princerehman.com/TakeDown/",
    order: 5,
  },
  {
    slug: "gambit-fighters",
    name: "Gambit Fighters",
    kind: "Game",
    description:
      "Chess where every capture attempt is settled by a one-on-one fight. The pieces move under FIDE chess rules; when one tries to take another, the game cuts to a side-on 2.5D cel-shaded anime Duel, and the winner holds the square. Built in Godot 4 for Windows and macOS, with a browser build you can play now. The source is private, so the live game is the public record of it.",
    homepageUrl: "https://gambit.port0.org",
    order: 6,
  },
  {
    slug: "deskcam",
    name: "DeskCam",
    kind: "Desktop app",
    description:
      "Turns one window into a webcam, so a call sees your work and not your whole desktop. Pick a window, a monitor or a camera, then choose DeskCam in your call app like any other camera. It leaves out the title bar, follows the window as it moves, and can send its picture to another of your computers over your private network. It is a camera on Windows 11 and on Ubuntu 26.04; the Mac app shows the same picture in a preview and can send it on. Free, open source and in public beta.",
    repoUrl: "https://github.com/princemanjee/DeskCam",
    homepageUrl: "https://cv.princerehman.com/DeskCam/",
    order: 7,
  },
];

export const projectsByOrder = [...projects].sort((a, b) => a.order - b.order);

/** Projects that get a page on this site (no homepage of their own, or a page block). */
export const projectsWithPages = projectsByOrder.filter((p) => p.page);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Path of a project's page on this site, or undefined when it has none. */
export function projectPagePath(p: Project): string | undefined {
  return p.page ? `/work/projects/${p.slug}` : undefined;
}
