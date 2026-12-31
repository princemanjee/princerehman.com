#!/usr/bin/env node
/**
 * ship.mjs: get the latest main and put it live, in one command.
 *
 *   npm run ship
 *
 * Run it from the repo folder on any machine that can push to GitHub. It does
 * every step of a publish in order and stops with a plain message at the
 * first one that fails:
 *
 *   1. Checks you are on main.
 *   2. Pulls from GitHub. Never opens an editor: a merge takes the default
 *      message.
 *   3. Installs any new dependencies.
 *   4. Converts blog/drop/, builds the site, checks the blog and publishes to
 *      gh-pages (scripts/blog.mjs publish). Local edits to files that are not
 *      part of the site, such as fleet state, do not block it.
 *   5. Pushes main, so GitHub matches this machine.
 *
 *   npm run ship -- --dry-run    everything except the two pushes
 *
 * Pure Node built-ins plus the git and npm CLIs.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DRY_RUN = process.argv.includes("--dry-run");
const WINDOWS = process.platform === "win32";

// Git must never stop to ask for a merge message or a password prompt it cannot show.
const env = { ...process.env, GIT_MERGE_AUTOEDIT: "no", GIT_EDITOR: "true", GIT_TERMINAL_PROMPT: "1" };

let step = 0;
function say(text) {
  step += 1;
  console.log(`\n[ship] ${step}. ${text}`);
}

function fail(message) {
  console.error(`\n[ship] STOPPED: ${message}\n`);
  process.exit(1);
}

/** Run a command, showing its output. Returns true when it succeeded. */
function run(cmd, args, { shell = false } = {}) {
  const r = spawnSync(cmd, args, { cwd: REPO, stdio: "inherit", env, shell });
  return r.status === 0;
}

/** Run a git command and return what it printed. */
function git(...args) {
  const r = spawnSync("git", args, { cwd: REPO, encoding: "utf8", env });
  if (r.status !== 0) fail(`git ${args.join(" ")} failed:\n${(r.stderr || r.stdout || "").trim()}`);
  return r.stdout.trim();
}

// 1. The right branch.
say("Checking the branch");
const branch = git("rev-parse", "--abbrev-ref", "HEAD");
if (branch !== "main") {
  fail(`You are on "${branch}". Publishing happens from main. Run: git checkout main`);
}
if (git("diff", "--name-only", "--diff-filter=U")) {
  fail("A merge is unfinished (files are in conflict). Run `git status`, resolve the files it lists, then run this again.");
}
console.log("[ship] On main.");

// 2. Latest from GitHub.
say("Pulling the latest from GitHub");
if (!run("git", ["pull", "--no-edit", "--no-rebase", "origin", "main"])) {
  fail(
    "The pull did not finish. If it names files you changed on this machine, commit them or put them aside with `git stash`, then run this again. " +
    "If it reports a conflict, run `git status` and resolve the files it lists.",
  );
}

// 3. Dependencies.
say("Installing dependencies");
if (!run("npm", ["install", "--no-audit", "--no-fund"], { shell: WINDOWS })) {
  fail("npm install failed. The lines above say why.");
}

if (!existsSync(path.join(REPO, ".env"))) {
  console.log(
    "\n[ship] Note: there is no .env file in this folder. The site will still build, but the contact form and the CV's " +
    "job matching get their settings from it (see .env.example).",
  );
}

// 4. Build, check, publish.
say(DRY_RUN ? "Building and checking (dry run: nothing is published)" : "Building, checking and publishing the site");
const publishArgs = [path.join(REPO, "scripts", "blog.mjs"), "publish", "--allow-dirty"];
if (DRY_RUN) publishArgs.push("--dry-run");
if (!run(process.execPath, publishArgs)) {
  fail("The publish step failed. The last lines above name the step and the reason. Nothing new went live.");
}

// 5. Keep GitHub's main in step with this machine.
if (DRY_RUN) {
  console.log("\n[ship] Dry run finished. Nothing was pushed. Run `npm run ship` to publish.\n");
  process.exit(0);
}
say("Pushing main to GitHub");
if (!run("git", ["push", "origin", "main"])) {
  console.error(
    "\n[ship] The site IS live, but pushing main failed (see above). Run `git push` once that is sorted, so GitHub has these commits.\n",
  );
  process.exit(1);
}

console.log(`
[ship] Done. The site is published.

  https://princerehman.com/

GitHub takes a minute or two to switch over, and a browser that already has a
page keeps its copy for up to ten minutes. To see the new version right away,
press Ctrl + Shift + R on the page, or open it in a private window.
`);
