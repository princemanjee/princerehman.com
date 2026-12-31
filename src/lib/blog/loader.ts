/**
 * The content loader for blog posts.
 *
 * Reads every post in blog/_posts and hands Astro one entry per post:
 *
 *   YYYY-MM-DD-slug.md     Markdown. Lone media lines and gallery blocks are
 *                          expanded first (see richMedia.ts), then the text
 *                          goes through Astro's Markdown renderer.
 *   YYYY-MM-DD-slug.html   HTML, used as written. This is what the drop
 *                          converter makes from an HTML page and what
 *                          blog/scripts/import-linkedin.py makes from a saved
 *                          LinkedIn article.
 *
 * Front matter is YAML between two "---" lines. Everything in it is optional:
 * title, date, tags, description, image, slug, draft / published,
 * original_url and original_site.
 *
 * A post is left out of the site when it is marked `draft: true` or
 * `published: false`, or when its date is still in the future at build time.
 */

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Loader, LoaderContext } from "astro/loaders";
import { parse as parseYaml } from "yaml";
import { parsePostDate, yearMonth } from "./dates";
import { firstImage, mediaKinds, transformRichMedia } from "./richMedia";

const POST_FILE = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.(md|markdown|mdown|html|htm)$/i;
const WORDS_PER_MINUTE = 220;
const EXCERPT_LENGTH = 180;

export interface SplitPost {
  data: Record<string, unknown>;
  body: string;
}

/** Separate a post's YAML front matter from its body. */
export function splitFrontMatter(text: string): SplitPost {
  const source = text.replace(/^\uFEFF/, "");
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { data: {}, body: source };
  // The core schema leaves dates as text, so parsePostDate reads them in the
  // blog's time zone instead of YAML reading them as UTC.
  const parsed = parseYaml(m[1], { schema: "core" });
  const data = parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {};
  return { data, body: source.slice(m[0].length) };
}

/** The address segment for a title or a tag: lower case, hyphens between words. */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    ldquo: "\u201c", rdquo: "\u201d", lsquo: "\u2018", rsquo: "\u2019",
    hellip: "\u2026", ndash: "\u2013", mdash: "\u2014", middot: "\u00b7",
  };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : all;
    }
    return named[code.toLowerCase()] ?? all;
  });
}

/** Rendered HTML as plain text on one line. */
export function plainText(html: string): string {
  const stripped = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    // A block boundary separates words; an inline tag (<code>, <em>, <a>) does not.
    .replace(/<\/?(?:p|div|li|ul|ol|h[1-6]|br|hr|tr|td|th|table|figure|figcaption|blockquote|pre|section|article|aside|header|footer)\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(stripped).replace(/\s+/g, " ").trim();
}

export function truncate(text: string, length = EXCERPT_LENGTH): string {
  return text.length > length ? text.slice(0, length - 3).trimEnd() + "..." : text;
}

export function readingMinutes(text: string): number {
  const words = text ? text.split(/\s+/).length : 0;
  return Math.floor(words / WORDS_PER_MINUTE) + 1;
}

function tagList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((t) => String(t).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(/\s*,\s*|\s+/).map((t) => t.trim()).filter(Boolean);
  return [];
}

/**
 * Where a post's picture lives on the site. Front matter and the drop
 * converter write blog pictures as "/media/<slug>/file" (relative to the
 * blog); the files themselves are served from /blog/media/.
 */
export function resolveImage(image: string | null | undefined): string | undefined {
  if (!image) return undefined;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(image) || image.startsWith("//")) return image;
  if (image.startsWith("/media/")) return `/blog${image}`;
  return image;
}

const str = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

export interface BlogLoaderOptions {
  /** The posts folder, relative to the project root. */
  dir: string;
  /** Used in place of the current time when leaving out future-dated posts. */
  now?: () => Date;
}

export function blogLoader({ dir, now = () => new Date() }: BlogLoaderOptions): Loader {
  let watching = false;

  async function sync(ctx: LoaderContext, postsDir: string, root: string): Promise<void> {
    const { store, logger, parseData, renderMarkdown, generateDigest } = ctx;
    const files = existsSync(postsDir) ? (await readdir(postsDir)).sort() : [];
    const kept = new Set<string>();
    const cutoff = now().getTime();

    for (const file of files) {
      const name = file.match(POST_FILE);
      if (!name) {
        if (!file.startsWith(".") && !file.startsWith("_")) {
          logger.warn(`${dir}/${file}: skipped, the name is not YYYY-MM-DD-slug.md or .html`);
        }
        continue;
      }
      const abs = path.join(postsDir, file);
      const text = await readFile(abs, "utf8");
      const { data, body } = splitFrontMatter(text);
      if (data.draft === true || data.published === false) continue;

      const isHtml = /\.html?$/i.test(file);
      const date = parsePostDate(data.date ?? `${name[1]}-${name[2]}-${name[3]}`);
      if (!date) {
        throw new Error(`${dir}/${file}: cannot read the date "${String(data.date)}". Use YYYY-MM-DD or YYYY-MM-DD HH:MM:SS -0600.`);
      }
      if (date.getTime() > cutoff) {
        logger.info(`${dir}/${file}: dated in the future, left out until then`);
        continue;
      }

      const slug = str(data.slug) ? slugify(String(data.slug)) : name[4];
      const { year, month } = yearMonth(date);
      const id = `${year}/${month}/${slug}`;
      if (kept.has(id)) {
        throw new Error(`${dir}/${file}: another post already has the address /blog/${id}/`);
      }

      const filePath = path.relative(root, abs).split(path.sep).join("/");
      const digest = generateDigest(text);
      kept.add(id);
      const existing = store.get(id);
      if (existing && existing.digest === digest && existing.filePath === filePath) continue;

      const source = isHtml ? body : transformRichMedia(body);
      const rendered = isHtml ? { html: body.trim() + "\n" } : await renderMarkdown(source);

      // The opening paragraph stands in for a missing description.
      const opening = body.replace(/^\s+/, "").split(/\r?\n[ \t]*\r?\n/)[0] ?? "";
      const openingHtml = isHtml ? opening : (await renderMarkdown(transformRichMedia(opening))).html;
      const description = str(data.description);

      const title = str(data.title) ?? name[4].replace(/-/g, " ");
      const entry = await parseData({
        id,
        filePath,
        data: {
          title,
          date,
          slug,
          year,
          month,
          url: `/blog/${id}/`,
          tags: tagList(data.tags),
          description,
          excerpt: plainText(openingHtml),
          image: resolveImage(str(data.image) ?? firstImage(body)),
          originalUrl: str(data.original_url),
          originalSite: str(data.original_site),
          mediaKinds: Array.isArray(data.media_kinds) ? data.media_kinds.map(String) : mediaKinds(body),
          minutes: readingMinutes(plainText(rendered.html)),
          format: isHtml ? "html" : "md",
        },
      });

      store.set({ id, data: entry, body, filePath, digest, rendered });
    }

    for (const id of store.keys()) {
      if (!kept.has(id)) store.delete(id);
    }
  }

  return {
    name: "prm-blog-posts",
    async load(ctx) {
      const root = fileURLToPath(ctx.config.root);
      const postsDir = path.resolve(root, dir);
      await sync(ctx, postsDir, root);

      // In `astro dev`, pick up new, edited and deleted posts as they happen.
      if (ctx.watcher && !watching) {
        watching = true;
        ctx.watcher.add(postsDir);
        const onChange = (changed: string): void => {
          if (!path.resolve(changed).startsWith(postsDir + path.sep)) return;
          sync(ctx, postsDir, root).catch((err) => ctx.logger.error(String(err?.message ?? err)));
        };
        ctx.watcher.on("add", onChange);
        ctx.watcher.on("change", onChange);
        ctx.watcher.on("unlink", onChange);
      }
    },
  };
}
