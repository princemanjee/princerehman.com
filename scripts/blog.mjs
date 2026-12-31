#!/usr/bin/env node
/**
 * blog.mjs: the blog's pipeline.
 *
 * The blog is part of the Astro site (src/pages/blog, posts in blog/_posts),
 * so one `astro build` builds everything. These commands add the steps
 * around that build:
 *
 *   npm run blog:convert    blog/drop/ -> blog/_posts/ (+ public/blog/media/)
 *   npm run blog:build      astro build into dist/ (the blog is dist/blog/)
 *   npm run blog:check      blog:build, then check every page, post and link
 *   npm run blog:serve      convert, then the dev server with live reload
 *   npm run blog:publish    convert, commit the new posts, build, check, then
 *                           publish dist/ to gh-pages with scripts/deploy-pages.mjs
 *
 * Flags: --dry-run (publish: stage the gh-pages commit, do not push),
 *        --no-commit (publish: do not commit converted posts; deploy needs a
 *        clean tree, so this implies --allow-dirty), --prune (convert).
 *
 * Pure Node built-ins plus the git CLI. No Ruby: the blog used to be a
 * Jekyll site (archived in archive/blog-hyperreal/).
 */

import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = path.join(REPO, "blog");
const DIST = path.join(REPO, "dist");
// Converted posts land in blog/, their media in public/blog/media/.
const BLOG_PATHS = ["blog", "public/blog"];

const [command = "build", ...rest] = process.argv.slice(2);
const flags = new Set(rest);
const log = (...a) => console.log("[blog]", ...a);

function run(cmd, args, opts = {}) {
  log(`$ ${[cmd, ...args].join(" ")}`);
  // shell: true so `npx` resolves on Windows (npx.cmd) as well as macOS and Linux.
  const r = spawnSync(cmd, args, { cwd: REPO, stdio: "inherit", shell: process.platform === "win32", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status ?? r.signal})`);
}

const load = (file) => import(pathToFileURL(path.join(BLOG, "scripts", file)).href);

async function convert() {
  const { convert: doConvert } = await load("convert-drop.mjs");
  return doConvert({ prune: flags.has("--prune") });
}

function build() {
  run("npx", ["astro", "build"]);
}

async function check() {
  const { checkSite } = await load("check-blog.mjs");
  const ok = checkSite({ dist: DIST, blog: BLOG });
  if (!ok) throw new Error("Blog check failed.");
}

function git(...args) {
  return execFileSync("git", args, { cwd: REPO, encoding: "utf8" }).trim();
}

async function publish() {
  const dryRun = flags.has("--dry-run");
  await convert();
  const allowDirty = flags.has("--allow-dirty") || flags.has("--no-commit");
  const changed = git("status", "--porcelain", "--", ...BLOG_PATHS);
  if (changed && !flags.has("--no-commit")) {
    git("add", "--", ...BLOG_PATHS);
    git("commit", "-q", "-m", "Blog: convert dropped posts");
    log("Committed the converted posts.");
  }
  build();
  await check();
  const deployArgs = [path.join(REPO, "scripts", "deploy-pages.mjs"), "--no-build"];
  if (dryRun) deployArgs.push("--dry-run");
  if (allowDirty) deployArgs.push("--allow-dirty");
  run(process.execPath, deployArgs, { shell: false });
}

const commands = {
  convert,
  build: async () => build(),
  check: async () => { build(); await check(); },
  serve: async () => {
    await convert();
    log("Starting the dev server. The blog is at http://localhost:4321/blog/");
    run("npx", ["astro", "dev"]);
  },
  publish,
};

if (!commands[command]) {
  console.error(`[blog] Unknown command "${command}". Use: ${Object.keys(commands).join(", ")}`);
  process.exit(2);
}
commands[command]().catch((err) => {
  console.error("[blog]", err.message);
  process.exit(1);
});
