#!/usr/bin/env node
/**
 * convert-drop.mjs: turn files dropped in blog/drop/ into posts in blog/_posts/.
 *
 * What it accepts (see blog/README.md for the full guide):
 *   drop/My first post.md          Markdown        -> one post
 *   drop/2026-12-14-notes.txt      plain text      -> one post (date from the name)
 *   drop/page.html                 an HTML page    -> one post (its <body>)
 *   drop/Trip to Lisbon/           a folder: one text file plus media beside it
 *                                  -> one post; every media file is copied
 * Media referenced from a loose file (photo.jpg next to it in drop/) is copied
 * too. Files and folders whose names start with "_" or "." are ignored.
 *
 * Front matter is optional. Without it:
 *   title  the first line (a "# Heading" or a short line), else the file name
 *   date   YYYY-MM-DD at the start of the name, else the file's modified time
 *   tags   a line "Tags: a, b" as the first or last line of the text
 *   slug   from the title
 *
 * Stability: blog/_data/drop-manifest.json remembers each source's slug, date
 * and output path, so re-running never changes a converted post's URL. An
 * unchanged source is skipped; an edited source rewrites the same post. A
 * deleted source keeps its post unless you pass --prune.
 *
 * Usage: node blog/scripts/convert-drop.mjs [--dry-run] [--prune] [--quiet]
 * Pure Node built-ins.
 */

import { createHash } from "node:crypto";
import {
  copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BLOG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PATHS = {
  drop: path.join(BLOG, "drop"),
  posts: path.join(BLOG, "_posts"),
  // Astro serves public/ as the site root, so this folder is /blog/media/.
  media: path.join(BLOG, "..", "public", "blog", "media"),
  manifest: path.join(BLOG, "_data", "drop-manifest.json"),
};
const MEDIA_URL = "/blog/media";

const TEXT_EXT = new Set([".md", ".markdown", ".mdown", ".mkd", ".txt", ".text", ".html", ".htm"]);
const MEDIA_EXT = new Set([
  ".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif", ".svg",
  ".mp4", ".webm", ".mov", ".m4v", ".ogv",
  ".mp3", ".m4a", ".aac", ".ogg", ".oga", ".wav", ".flac",
  ".pdf", ".vtt", ".zip",
]);
const MEDIA_RE_EXT = [...MEDIA_EXT].map((e) => e.slice(1)).join("|");
// A local path token: preceded by start, space, ( " ' = or |, and made of path characters.
const LOCAL_REF = new RegExp(
  `(^|[\\s("'=|])((?:\\.\\/)?[\\w.\\-\\/%]+\\.(?:${MEDIA_RE_EXT}))(?=$|[\\s)"'?#|])`,
  "gim",
);

const ignored = (name) => name.startsWith(".") || name.startsWith("_");
const isText = (name) => TEXT_EXT.has(path.extname(name).toLowerCase());
const isMedia = (name) => MEDIA_EXT.has(path.extname(name).toLowerCase());

export function slugify(s) {
  return s
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "") || "post";
}

export function humanize(name) {
  const base = name.replace(/\.[^.]+$/, "").replace(/^\d{4}-\d{2}-\d{2}[-_ ]?/, "");
  const words = base.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : "Untitled";
}

/** Minimal front matter reader: key: value, key: [a, b], and "- item" lists. */
export function splitFrontMatter(text) {
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, raw: "", body: text.replace(/^﻿/, "") };
  const data = {};
  let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { data[listKey].push(unquote(item[1])); continue; }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value === "") { data[key] = []; listKey = key; continue; }
    listKey = null;
    const arr = value.match(/^\[(.*)\]$/);
    data[key] = arr ? arr[1].split(",").map((v) => unquote(v.trim())).filter(Boolean) : unquote(value.trim());
  }
  return { data, raw: m[1], body: text.slice(m[0].length) };
}
const unquote = (v) => v.replace(/^(["'])(.*)\1$/, "$2");

function yamlString(s) {
  return JSON.stringify(String(s)); // JSON strings are valid YAML scalars
}

function pad(n) { return String(n).padStart(2, "0"); }
export function formatDate(d) {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const oh = pad(Math.floor(Math.abs(off) / 60));
  const om = pad(Math.abs(off) % 60);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${sign}${oh}${om}`;
}

/** Pull title, tags and body out of the source text. */
export function analyse(name, text) {
  const ext = path.extname(name).toLowerCase();
  const { data, body: afterFm } = splitFrontMatter(text);
  let body = afterFm.replace(/\r\n?/g, "\n");
  let title = data.title;
  let tags = data.tags ?? data.categories;
  const html = ext === ".html" || ext === ".htm";

  if (html) {
    const bodyMatch = body.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const docTitle = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (bodyMatch) body = bodyMatch[1];
    if (!title) {
      const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const t = (h1 && h1[1]) || (docTitle && docTitle[1]);
      if (t) {
        title = decodeEntities(t.replace(/<[^>]+>/g, "")).trim();
        if (h1) body = body.replace(h1[0], "");
      }
    }
    body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (s) => (/src=/.test(s) ? s : ""));
  } else {
    const lines = body.split("\n");
    if (!title) {
      const i = lines.findIndex((l) => l.trim());
      if (i >= 0) {
        const first = lines[i].trim();
        const heading = first.match(/^#{1,2}\s+(.+?)\s*#*$/);
        const next = (lines[i + 1] ?? "").trim();
        if (heading) { title = heading[1]; lines.splice(i, 1); }
        else if (/^=+$/.test(next) || /^-+$/.test(next)) { title = first; lines.splice(i, 2); }
        else if (first.length <= 100 && !/[.:;,]$/.test(first) && !LOCAL_REF.test(first) && !/^https?:/.test(first)) {
          title = first; lines.splice(i, 1);
        }
        LOCAL_REF.lastIndex = 0;
      }
    }
    // Tags line, first or last non-empty line.
    if (!tags) {
      const idx = [lines.findIndex((l) => l.trim()), findLastIndex(lines, (l) => l.trim())];
      for (const i of idx) {
        const m = i >= 0 && lines[i].match(/^\s*tags?:\s*(.+)$/i);
        if (m) { tags = m[1].split(/[,;#]/).map((t) => t.trim()).filter(Boolean); lines.splice(i, 1); break; }
      }
    }
    body = lines.join("\n");
  }
  if (typeof tags === "string") tags = tags.split(",").map((t) => t.trim()).filter(Boolean);
  return {
    data,
    title: (title || humanize(name)).trim(),
    tags: tags || [],
    body: body.replace(/^\n+/, "").replace(/\s+$/, "") + "\n",
    html,
  };
}

function findLastIndex(arr, fn) {
  for (let i = arr.length - 1; i >= 0; i--) if (fn(arr[i])) return i;
  return -1;
}
function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

/** Local media paths referenced in the body that exist under baseDir. */
export function localRefs(body, baseDir) {
  const found = new Set();
  for (const m of body.matchAll(LOCAL_REF)) {
    const ref = m[2];
    if (ref.startsWith("/")) continue;
    let rel;
    try { rel = decodeURIComponent(ref.replace(/^\.\//, "")); } catch { continue; }
    const abs = path.resolve(baseDir, rel);
    if (!abs.startsWith(baseDir + path.sep)) continue; // never outside the drop item
    if (existsSync(abs) && statSync(abs).isFile()) found.add(ref);
  }
  return [...found];
}

function rewriteRefs(body, refs, slug) {
  if (!refs.length) return body;
  const set = new Set(refs);
  return body.replace(LOCAL_REF, (all, pre, ref) => {
    if (!set.has(ref)) return all;
    const rel = decodeURIComponent(ref.replace(/^\.\//, ""));
    const url = `${MEDIA_URL}/${slug}/${rel.split("/").map(encodeURIComponent).join("/")}`;
    return pre + url;
  });
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (ignored(e.name)) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkFiles(abs, base));
    else out.push(path.relative(base, abs));
  }
  return out.sort();
}

/** Each drop item: { key, textFile, baseDir, mediaFiles } */
export function findItems(dropDir = PATHS.drop) {
  if (!existsSync(dropDir)) return [];
  const items = [];
  for (const e of readdirSync(dropDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (ignored(e.name)) continue;
    const abs = path.join(dropDir, e.name);
    if (e.isFile() && isText(e.name)) {
      items.push({ key: e.name, textFile: abs, baseDir: dropDir, mediaFiles: null });
    } else if (e.isDirectory()) {
      const files = walkFiles(abs);
      const texts = files.filter((f) => isText(f) && !f.includes(path.sep));
      if (!texts.length) continue;
      const main =
        texts.find((f) => /^(index|post)\./i.test(f)) ||
        texts.find((f) => /\.(md|markdown|mdown|mkd)$/i.test(f)) ||
        texts[0];
      items.push({
        key: e.name + "/",
        folderName: e.name,
        textFile: path.join(abs, main),
        baseDir: abs,
        mediaFiles: files.filter(isMedia),
      });
    }
  }
  return items;
}

function hashItem(item, text) {
  const h = createHash("sha256").update(text);
  for (const f of item.mediaFiles || []) {
    const st = statSync(path.join(item.baseDir, f));
    h.update(`${f}:${st.size}:${st.mtimeMs}`);
  }
  return h.digest("hex").slice(0, 16);
}

function loadManifest(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return { version: 1, items: {} }; }
}

function copyIfChanged(from, to) {
  if (existsSync(to)) {
    const a = statSync(from), b = statSync(to);
    if (a.size === b.size && a.mtimeMs <= b.mtimeMs) return false;
  }
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
  return true;
}

export function convert({ dryRun = false, prune = false, quiet = false, paths = PATHS } = {}) {
  const log = (...a) => { if (!quiet) console.log("[blog:convert]", ...a); };
  const manifest = loadManifest(paths.manifest);
  const items = findItems(paths.drop);
  const usedSlugs = new Set(Object.values(manifest.items).map((m) => m.slug));
  const existingPosts = existsSync(paths.posts) ? readdirSync(paths.posts) : [];
  for (const f of existingPosts) usedSlugs.add(f.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.[^.]+$/, ""));
  const result = { created: [], updated: [], unchanged: [], pruned: [], orphaned: [] };
  const seen = new Set();

  for (const item of items) {
    seen.add(item.key);
    const text = readFileSync(item.textFile, "utf8");
    const hash = hashItem(item, text);
    const prev = manifest.items[item.key];
    if (prev && prev.hash === hash && existsSync(path.join(paths.posts, prev.post))) {
      result.unchanged.push(prev.post);
      continue;
    }

    const a = analyse(item.folderName ? item.folderName : path.basename(item.textFile), text);
    if (a.data.draft === "true" || a.data.published === "false") { log(`skip draft ${item.key}`); continue; }

    // Slug: kept from the first conversion; else front matter; else title.
    let slug = prev?.slug || (a.data.slug ? slugify(a.data.slug) : null);
    if (!slug) {
      const baseSlug = slugify(a.title);
      slug = baseSlug;
      for (let n = 2; usedSlugs.has(slug); n++) slug = `${baseSlug}-${n}`;
    }
    usedSlugs.add(slug);

    // Date: front matter, then the name, then the first conversion, then mtime.
    const nameForDate = item.folderName || path.basename(item.textFile);
    const nameDate = nameForDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    let date;
    if (a.data.date) date = String(a.data.date);
    else if (nameDate) date = `${nameDate[1]}-${nameDate[2]}-${nameDate[3]} 09:00:00 ${formatDate(new Date()).slice(-5)}`;
    else if (prev?.date) date = prev.date;
    else date = formatDate(statSync(item.textFile).mtime);
    const day = date.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error(`${item.key}: cannot read date "${date}"`);

    // Media: every file in a folder item; referenced files for a loose file.
    const refs = localRefs(a.body, item.baseDir);
    const mediaRel = item.mediaFiles ? [...new Set([...item.mediaFiles.map((f) => f.split(path.sep).join("/")), ...refs.map((r) => decodeURIComponent(r.replace(/^\.\//, "")))])] :
      refs.map((r) => decodeURIComponent(r.replace(/^\.\//, "")));
    const body = rewriteRefs(a.body, refs, slug);

    const ext = a.html ? ".html" : ".md";
    const postName = `${day}-${slug}${ext}`;
    const fm = ["---", `title: ${yamlString(a.title)}`, `date: ${date}`];
    if (a.tags.length) fm.push(`tags: [${a.tags.map(yamlString).join(", ")}]`);
    for (const k of ["description", "image"]) if (a.data[k]) fm.push(`${k}: ${yamlString(a.data[k])}`);
    fm.push(`source: ${yamlString("drop/" + item.key)}`, "---", "");
    const out = fm.join("\n") + body;

    if (!dryRun) {
      mkdirSync(paths.posts, { recursive: true });
      if (prev?.post && prev.post !== postName) rmSync(path.join(paths.posts, prev.post), { force: true });
      writeFileSync(path.join(paths.posts, postName), out);
      for (const rel of mediaRel) {
        copyIfChanged(path.join(item.baseDir, rel), path.join(paths.media, slug, rel));
      }
      manifest.items[item.key] = { slug, date, post: postName, hash, media: mediaRel };
    }
    (prev ? result.updated : result.created).push(postName);
    log(`${prev ? "updated" : "created"} _posts/${postName}${mediaRel.length ? ` (+${mediaRel.length} media)` : ""}`);
  }

  for (const [key, m] of Object.entries(manifest.items)) {
    if (seen.has(key)) continue;
    if (prune) {
      if (!dryRun) {
        rmSync(path.join(paths.posts, m.post), { force: true });
        rmSync(path.join(paths.media, m.slug), { recursive: true, force: true });
        delete manifest.items[key];
      }
      result.pruned.push(m.post);
      log(`pruned _posts/${m.post} (source drop/${key} is gone)`);
    } else {
      result.orphaned.push(m.post);
    }
  }
  if (result.orphaned.length) log(`kept ${result.orphaned.length} post(s) whose drop source is gone; --prune removes them`);

  if (!dryRun) {
    mkdirSync(path.dirname(paths.manifest), { recursive: true });
    const sorted = Object.fromEntries(Object.entries(manifest.items).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(paths.manifest, JSON.stringify({ version: 1, items: sorted }, null, 2) + "\n");
  }
  log(`${result.created.length} created, ${result.updated.length} updated, ${result.unchanged.length} unchanged`);
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = new Set(process.argv.slice(2));
  try {
    convert({ dryRun: args.has("--dry-run"), prune: args.has("--prune"), quiet: args.has("--quiet") });
  } catch (err) {
    console.error("[blog:convert]", err.message);
    process.exit(1);
  }
}
