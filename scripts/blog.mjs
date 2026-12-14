#!/usr/bin/env node
/**
 * blog.mjs: the blog's build pipeline, beside the Astro site.
 *
 *   npm run blog:convert    blog/drop/ -> blog/_posts/ (+ media)
 *   npm run blog:build      astro build into dist/, then Jekyll into dist/blog/
 *   npm run blog:check      blog:build, then check every page, post and link
 *   npm run blog:serve      Jekyll preview of the blog alone at :4000/blog/
 *   npm run blog:publish    convert, commit the new posts, build, check, then
 *                           publish dist/ to gh-pages with scripts/deploy-pages.mjs
 *
 * Flags: --dry-run (publish: stage the gh-pages commit, do not push),
 *        --no-commit (publish: do not commit converted posts; deploy needs a
 *        clean tree, so this implies --allow-dirty), --prune (convert).
 *
 * Jekyll needs Ruby 3.1 or newer. The system Ruby on macOS is 2.6, so this
 * looks for Homebrew's (brew install ruby), then rbenv, then RUBY_BIN.
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = path.join(REPO, "blog");
const DIST = path.join(REPO, "dist");

const [command = "build", ...rest] = process.argv.slice(2);
const flags = new Set(rest);
const log = (...a) => console.log("[blog]", ...a);

function run(cmd, args, opts = {}) {
  log(`$ ${[cmd, ...args].join(" ")}`);
  const r = spawnSync(cmd, args, { cwd: REPO, stdio: "inherit", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status ?? r.signal})`);
}

function rubyVersionOk(bin) {
  try {
    const v = execFileSync(path.join(bin, "ruby"), ["-e", "print RUBY_VERSION"], { encoding: "utf8" });
    const [maj, min] = v.split(".").map(Number);
    return maj > 3 || (maj === 3 && min >= 1);
  } catch { return false; }
}

/** PATH with a modern Ruby first. */
function rubyEnv() {
  const home = process.env.HOME || "";
  const candidates = [
    process.env.RUBY_BIN,
    "/opt/homebrew/opt/ruby/bin",
    "/usr/local/opt/ruby/bin",
    path.join(home, ".rbenv", "shims"),
    path.join(home, ".rubies", "current", "bin"),
    ...(process.env.PATH || "").split(path.delimiter),
  ].filter(Boolean);
  const bin = candidates.find((d) => existsSync(path.join(d, "ruby")) && rubyVersionOk(d));
  if (!bin) {
    throw new Error("Jekyll needs Ruby 3.1+. Install it with `brew install ruby` (or rbenv), or set RUBY_BIN to its bin folder.");
  }
  const env = { ...process.env, PATH: [bin, process.env.PATH].join(path.delimiter), BUNDLE_GEMFILE: path.join(BLOG, "Gemfile") };
  return env;
}

function bundle(args, env) {
  run("bundle", args, { cwd: BLOG, env });
}

function ensureGems(env) {
  const r = spawnSync("bundle", ["check"], { cwd: BLOG, env, stdio: "ignore" });
  if (r.status !== 0) {
    bundle(["config", "set", "--local", "path", "vendor/bundle"], env);
    bundle(["install"], env);
  }
}

async function convert() {
  const { convert: doConvert } = await import(path.join(BLOG, "scripts", "convert-drop.mjs"));
  return doConvert({ prune: flags.has("--prune") });
}

function buildAstro() {
  run("npx", ["astro", "build"]);
}

function buildJekyll() {
  const env = rubyEnv();
  ensureGems(env);
  bundle(["exec", "jekyll", "build", "--source", BLOG, "--destination", path.join(DIST, "blog"), "--strict_front_matter"], { ...env, JEKYLL_ENV: "production" });
}

async function check() {
  const { checkSite } = await import(path.join(BLOG, "scripts", "check-blog.mjs"));
  const ok = checkSite({ dist: DIST, blog: BLOG });
  if (!ok) throw new Error("Blog check failed.");
}

function git(...args) {
  return execFileSync("git", args, { cwd: REPO, encoding: "utf8" }).trim();
}

async function publish() {
  const dryRun = flags.has("--dry-run");
  await convert();
  let allowDirty = flags.has("--allow-dirty") || flags.has("--no-commit");
  const changed = git("status", "--porcelain", "--", "blog");
  if (changed && !flags.has("--no-commit")) {
    git("add", "--", "blog");
    git("commit", "-q", "-m", "Blog: convert dropped posts");
    log("Committed the converted posts.");
  }
  buildAstro();
  buildJekyll();
  await check();
  const deployArgs = [path.join(REPO, "scripts", "deploy-pages.mjs"), "--no-build"];
  if (dryRun) deployArgs.push("--dry-run");
  if (allowDirty) deployArgs.push("--allow-dirty");
  run(process.execPath, deployArgs);
}

const commands = {
  convert,
  build: async () => { buildAstro(); buildJekyll(); },
  "build:jekyll": async () => buildJekyll(),
  check: async () => { buildAstro(); buildJekyll(); await check(); },
  serve: async () => {
    const env = rubyEnv();
    ensureGems(env);
    bundle(["exec", "jekyll", "serve", "--source", BLOG, "--livereload"], env);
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
