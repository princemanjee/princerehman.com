#!/usr/bin/env node
/**
 * deploy-pages.mjs
 *
 * Builds the site locally (Astro into dist/, the Jekyll blog into dist/blog/)
 * and publishes `dist/` to the `gh-pages` branch,
 * which GitHub Pages serves directly. This replaces the old GitHub Actions
 * deploy workflow: nothing about the build runs in CI any more.
 *
 * Usage:
 *   npm run deploy                 build (no resume sync) and publish
 *   npm run deploy -- --sync       run sync:resume first, so the CV picks up
 *                                  JobApplyFramework/Assets/resume.json
 *   npm run deploy -- --no-build   publish the existing dist/ as is
 *   npm run deploy -- --allow-dirty  publish even with uncommitted changes
 *   npm run deploy -- --dry-run    build and stage, but do not push
 *
 * By default it refuses to deploy from a dirty working tree, so every deploy
 * maps to a commit on main (the deploy commit message records that SHA).
 *
 * Resume sync is opt-in because a local build can see the canonical resume
 * source, which CI never could; syncing silently would ship unreviewed CV
 * content. If resume data changes, also run `npm run resume:pdf` before
 * deploying so the downloadable PDF matches.
 *
 * Pure Node built-ins plus the git CLI.
 */

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(REPO_ROOT, "dist");
const BRANCH = "gh-pages";

const args = new Set(process.argv.slice(2));
const SYNC = args.has("--sync");
const NO_BUILD = args.has("--no-build");
const ALLOW_DIRTY = args.has("--allow-dirty");
const DRY_RUN = args.has("--dry-run");

function log(...parts) {
  console.log("[deploy]", ...parts);
}

function git(cwd, ...gitArgs) {
  return execFileSync("git", gitArgs, { cwd, encoding: "utf8" }).trim();
}

function run(command) {
  log(`$ ${command}`);
  const result = spawnSync(command, { cwd: REPO_ROOT, stdio: "inherit", shell: true });
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command}`);
  }
}

// 1. Working tree must be clean so the deploy matches a commit.
const dirty = git(REPO_ROOT, "status", "--porcelain");
if (dirty && !ALLOW_DIRTY) {
  console.error("[deploy] Working tree has uncommitted changes. Commit first, or pass --allow-dirty.");
  console.error(dirty);
  process.exit(1);
}
const sourceSha = git(REPO_ROOT, "rev-parse", "--short", "HEAD");
const sourceBranch = git(REPO_ROOT, "rev-parse", "--abbrev-ref", "HEAD");

// 2. Build. `astro build` directly skips the prebuild resume sync.
if (!NO_BUILD) {
  if (SYNC) run("npm run sync:resume");
  run("npx astro build");
  // The blog (Jekyll) builds into dist/blog; see blog/README.md.
  if (existsSync(path.join(REPO_ROOT, "blog", "_config.yml"))) run("node scripts/blog.mjs build:jekyll");
}
if (!existsSync(path.join(DIST, "index.html"))) {
  throw new Error("dist/index.html is missing; the build did not produce a site.");
}
if (!existsSync(path.join(DIST, "CNAME"))) {
  throw new Error("dist/CNAME is missing; publishing without it would drop the custom domain.");
}
// gh-pages is replaced wholesale, so a build without the blog would unpublish it.
if (existsSync(path.join(REPO_ROOT, "blog", "_config.yml")) && !existsSync(path.join(DIST, "blog", "index.html"))) {
  throw new Error("dist/blog/index.html is missing; publishing now would take the blog down. Run npm run blog:build first.");
}
// Without this, Pages runs Jekyll and drops the `_astro/` asset folder.
writeFileSync(path.join(DIST, ".nojekyll"), "");

// 3. Stage dist/ on top of the current gh-pages branch in a scratch repo.
const remoteUrl = git(REPO_ROOT, "remote", "get-url", "origin");
const work = mkdtempSync(path.join(os.tmpdir(), "princerehman-deploy-"));
try {
  git(work, "init", "--quiet");
  // Publish build output byte for byte; no CRLF conversion on Windows.
  git(work, "config", "core.autocrlf", "false");
  git(work, "remote", "add", "origin", remoteUrl);
  const remoteHasBranch = git(work, "ls-remote", "--heads", "origin", BRANCH) !== "";
  if (remoteHasBranch) {
    git(work, "fetch", "--quiet", "--depth", "1", "origin", BRANCH);
    git(work, "checkout", "--quiet", "-b", BRANCH, "FETCH_HEAD");
  } else {
    git(work, "checkout", "--quiet", "--orphan", BRANCH);
  }

  for (const entry of readdirSync(work)) {
    if (entry !== ".git") rmSync(path.join(work, entry), { recursive: true, force: true });
  }
  cpSync(DIST, work, { recursive: true });

  git(work, "add", "--all");
  const staged = git(work, "status", "--porcelain");
  if (!staged) {
    log("No changes to publish; gh-pages already matches this build.");
    rmSync(work, { recursive: true, force: true });
    process.exit(0);
  }
  git(work, "-c", "core.autocrlf=false", "commit", "--quiet", "-m",
    `Deploy ${sourceBranch}@${sourceSha}${dirty ? " (dirty tree)" : ""}`);

  if (DRY_RUN) {
    log(`Dry run: staged deploy commit in ${work}, not pushed.`);
    process.exit(0);
  }
  git(work, "push", "--quiet", "origin", `${BRANCH}:${BRANCH}`);
  log(`Published ${sourceBranch}@${sourceSha} to ${BRANCH}. Pages updates within a minute or two.`);
} finally {
  if (!DRY_RUN) rmSync(work, { recursive: true, force: true });
}
