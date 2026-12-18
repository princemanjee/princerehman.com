#!/usr/bin/env node
/**
 * vendor-hyperreal.mjs
 *
 * Copies the Hyperreal 3D design system into the blog theme, so the blog
 * builds from files in this repo and never from a path on one machine.
 *
 *   assets/hyperreal-3d/tokens.css   tokens, verbatim
 *   assets/hyperreal-3d/bundle.css   component and material CSS, verbatim
 *   assets/hyperreal-3d/bundle.js    React components incl. PrismPanel, verbatim
 *   assets/hyperreal-3d/engine.js    the colour engine alone, cut from bundle.js
 *                                    (no React), so every page can restore the
 *                                    saved look in <head> before it paints
 *   assets/hyperreal-3d/react*.js    React 18 UMD, loaded only when the Prism
 *                                    panel is opened
 *
 * Usage:
 *   node blog/scripts/vendor-hyperreal.mjs [path-to/hyperreal-3d]
 * The source defaults to $HYPERREAL_DIR, then to a Design-Systems checkout
 * beside this repo (../Design-Systems/docs/live/hyperreal-3d).
 */

import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BLOG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = path.resolve(BLOG, "..");
const OUT = path.join(BLOG, "assets", "hyperreal-3d");

const src = path.resolve(
  process.argv[2] ||
    process.env.HYPERREAL_DIR ||
    path.join(REPO, "..", "Design-Systems", "docs", "live", "hyperreal-3d"),
);
// Worktrees live deeper than a plain checkout; walk up to find the sibling repo.
function findSource() {
  if (existsSync(path.join(src, "tokens.css"))) return src;
  let dir = REPO;
  for (let i = 0; i < 6; i++) {
    const guess = path.join(dir, "..", "Design-Systems", "docs", "live", "hyperreal-3d");
    if (existsSync(path.join(guess, "tokens.css"))) return path.resolve(guess);
    dir = path.dirname(dir);
  }
  throw new Error(`Hyperreal 3D not found at ${src}. Pass its path or set HYPERREAL_DIR.`);
}
const SRC = findSource();

const banner = (what) =>
  `/* Hyperreal 3D ${what}: vendored from the Design-Systems repo by blog/scripts/vendor-hyperreal.mjs. Do not edit; re-run the script. */\n`;

writeFileSync(path.join(OUT, "tokens.css"), banner("tokens") + readFileSync(path.join(SRC, "tokens.css"), "utf8"));
writeFileSync(path.join(OUT, "bundle.css"), banner("components") + readFileSync(path.join(SRC, "components", "bundle.css"), "utf8"));
const bundle = readFileSync(path.join(SRC, "components", "bundle.js"), "utf8");
writeFileSync(path.join(OUT, "bundle.js"), bundle);

// The engine is everything before the component section, which is the first
// place the bundle touches window.React.
const cut = bundle.indexOf('var P = "hyp";');
if (cut < 0) throw new Error("bundle.js layout changed: engine boundary not found.");
const engine =
  banner("colour engine") +
  bundle.slice(0, cut) +
  "window.Hyperreal3D = Object.assign(window.Hyperreal3D || {}, { engine: ENGINE });\n})();\n";
writeFileSync(path.join(OUT, "engine.js"), engine);

// React 18 UMD for the lazily loaded Prism panel.
for (const [pkg, file, out] of [
  ["react", "umd/react.production.min.js", "react.production.min.js"],
  ["react-dom", "umd/react-dom.production.min.js", "react-dom.production.min.js"],
]) {
  const from = path.join(REPO, "node_modules", pkg, file);
  if (existsSync(from)) copyFileSync(from, path.join(OUT, out));
  else if (!existsSync(path.join(OUT, out))) console.warn(`[vendor] ${pkg} not installed; run npm install.`);
}

console.log(`[vendor] Hyperreal 3D copied from ${path.relative(REPO, SRC) || SRC} into ${path.relative(REPO, OUT)}`);
