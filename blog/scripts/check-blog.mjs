#!/usr/bin/env node
/**
 * check-blog.mjs: checks a built site (dist/ with the blog in dist/blog/).
 *
 *   1. The Astro site built: dist/index.html exists and its nav links to /blog/.
 *   2. Every post in blog/_posts produced a page, and the feed lists it.
 *   3. Every local href, src, poster and srcset in every blog page resolves to
 *      a file in dist/ (posts, media, assets, and links back into the Astro site).
 *   4. Every file copied by the drop converter is present in dist/blog/media.
 *
 * Run through `npm run blog:check`, which builds first. Run alone with
 *   node blog/scripts/check-blog.mjs [distDir]
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(abs));
    else out.push(abs);
  }
  return out;
}

function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = {};
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1");
  }
  return data;
}

/** The URL Jekyll gives a post under permalink /:year/:month/:title/. */
export function postUrl(file, text) {
  const base = path.basename(file).replace(/\.[^.]+$/, "");
  const m = base.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)$/);
  if (!m) return null;
  const fm = frontMatter(text);
  const [y, mo] = fm.date ? fm.date.slice(0, 7).split("-") : [m[1], m[2]];
  const slug = fm.slug || m[4];
  return `/blog/${y}/${mo}/${slug}/`;
}

function resolves(dist, urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return false; }
  const abs = path.join(dist, p);
  if (!abs.startsWith(dist)) return false;
  if (existsSync(abs) && statSync(abs).isFile()) return true;
  if (existsSync(path.join(abs, "index.html"))) return true;
  if (existsSync(abs + ".html")) return true;
  return false;
}

const ATTR = /\s(?:href|src|poster|data-react|data-react-dom|data-bundle)\s*=\s*"([^"]*)"/gi;
const SRCSET = /\ssrcset\s*=\s*"([^"]*)"/gi;

export function checkSite({ dist, blog, quiet = false } = {}) {
  const errors = [];
  const say = (...a) => { if (!quiet) console.log("[blog:check]", ...a); };
  const blogOut = path.join(dist, "blog");

  // 1. Astro output.
  const home = path.join(dist, "index.html");
  if (!existsSync(home)) errors.push("dist/index.html is missing: the Astro site did not build.");
  else if (!/href="\/blog\/?"/.test(readFileSync(home, "utf8"))) errors.push("The Astro home page has no link to /blog/ in its navigation.");
  if (!existsSync(path.join(dist, "CNAME"))) errors.push("dist/CNAME is missing.");

  if (!existsSync(path.join(blogOut, "index.html"))) {
    errors.push("dist/blog/index.html is missing: Jekyll did not build.");
    errors.forEach((e) => console.error("[blog:check] FAIL", e));
    return false;
  }

  // 2. Every post has a page and a feed entry.
  const postsDir = path.join(blog, "_posts");
  const posts = existsSync(postsDir) ? readdirSync(postsDir).filter((f) => /\.(md|markdown|html)$/.test(f)) : [];
  const feedPath = path.join(blogOut, "feed.xml");
  const feed = existsSync(feedPath) ? readFileSync(feedPath, "utf8") : "";
  if (!feed) errors.push("dist/blog/feed.xml is missing.");
  for (const f of posts) {
    const url = postUrl(f, readFileSync(path.join(postsDir, f), "utf8"));
    if (!url) { errors.push(`_posts/${f}: name is not YYYY-MM-DD-slug`); continue; }
    if (!resolves(dist, url)) errors.push(`_posts/${f}: no page at ${url}`);
    else if (feed && posts.length <= 30 && !feed.includes(`https://princerehman.com${url}`)) errors.push(`feed.xml does not list ${url}`);
  }

  // 3. Local links in every blog page.
  const pages = walk(blogOut).filter((f) => f.endsWith(".html"));
  let links = 0;
  for (const page of pages) {
    const html = readFileSync(page, "utf8");
    const pageUrl = "/" + path.relative(dist, page).split(path.sep).join("/");
    const refs = [...html.matchAll(ATTR)].map((m) => m[1]);
    for (const m of html.matchAll(SRCSET)) refs.push(...m[1].split(",").map((s) => s.trim().split(/\s+/)[0]));
    for (let ref of refs) {
      ref = ref.replace(/&amp;/g, "&");
      if (!ref || /^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(ref) || ref.startsWith("//")) continue;
      const clean = ref.split("#")[0].split("?")[0];
      if (!clean) continue;
      const target = clean.startsWith("/") ? clean : new URL(clean, "https://x" + pageUrl).pathname;
      links++;
      if (!resolves(dist, target)) errors.push(`${pageUrl}: broken link ${ref}`);
    }
  }

  // 4. Converted media is in the build.
  const manifestPath = path.join(blog, "_data", "drop-manifest.json");
  let mediaCount = 0;
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    for (const [key, m] of Object.entries(manifest.items)) {
      if (!posts.includes(m.post)) errors.push(`drop-manifest: drop/${key} points at missing _posts/${m.post}`);
      for (const rel of m.media || []) {
        mediaCount++;
        if (!existsSync(path.join(blogOut, "media", m.slug, rel))) errors.push(`media/${m.slug}/${rel} (from drop/${key}) is not in the build`);
      }
    }
  }

  say(`${posts.length} posts, ${pages.length} blog pages, ${links} local links, ${mediaCount} dropped media files checked.`);
  if (errors.length) {
    for (const e of errors) console.error("[blog:check] FAIL", e);
    return false;
  }
  say("All good.");
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const blog = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const dist = path.resolve(process.argv[2] || path.join(blog, "..", "dist"));
  process.exit(checkSite({ dist, blog }) ? 0 : 1);
}
