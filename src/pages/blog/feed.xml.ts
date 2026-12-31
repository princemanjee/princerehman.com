/**
 * /blog/feed.xml: the blog's Atom feed.
 *
 * Same address, same format and same entry ids as the feed the blog has
 * always published, so existing subscribers see no duplicates. Carries the
 * thirty newest posts in full.
 */

import type { APIRoute } from "astro";
import { toIsoInZone } from "../../lib/blog/dates";
import { BLOG, getPosts, summary } from "../../lib/blog/posts";

const FEED_LIMIT = 30;

const esc = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "]]>" cannot appear inside a CDATA section, so it is split across two.
const cdata = (value: string): string => `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL("https://princerehman.com")).href.replace(/\/$/, "");
  const posts = (await getPosts()).slice(0, FEED_LIMIT);
  const author = `<author><name>${esc(BLOG.author)}</name></author>`;

  const entries = posts.map((post) => {
    const { data } = post;
    const url = `${origin}${data.url}`;
    const when = toIsoInZone(data.date);
    const image = data.image ? new URL(data.image, origin).href : undefined;
    return [
      "<entry>",
      `<title type="html">${esc(data.title)}</title>`,
      `<link href="${esc(url)}" rel="alternate" type="text/html" title="${esc(data.title)}" />`,
      `<published>${when}</published>`,
      `<updated>${when}</updated>`,
      // No trailing slash: this is the id readers already hold for each post.
      `<id>${esc(url.replace(/\/$/, ""))}</id>`,
      `<content type="html" xml:base="${esc(url)}">${cdata(post.rendered?.html ?? "")}</content>`,
      author,
      ...data.tags.map((tag) => `<category term="${esc(tag)}" />`),
      `<summary type="html">${cdata(esc(summary(post)))}</summary>`,
      ...(image
        ? [
            `<media:thumbnail xmlns:media="http://search.yahoo.com/mrss/" url="${esc(image)}" />`,
            `<media:content medium="image" url="${esc(image)}" xmlns:media="http://search.yahoo.com/mrss/" />`,
          ]
        : []),
      "</entry>",
    ].join("");
  });

  const xml = [
    `<?xml version="1.0" encoding="utf-8"?>`,
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">`,
    `<generator uri="https://astro.build/">Astro</generator>`,
    `<link href="${origin}${BLOG.feedPath}" rel="self" type="application/atom+xml" />`,
    `<link href="${origin}${BLOG.path}" rel="alternate" type="text/html" hreflang="en" />`,
    `<updated>${toIsoInZone(new Date())}</updated>`,
    `<id>${origin}${BLOG.feedPath}</id>`,
    `<title type="html">${esc(BLOG.title)}</title>`,
    `<subtitle>${esc(BLOG.description)}</subtitle>`,
    author,
    ...entries,
    `</feed>`,
  ].join("\n");

  return new Response(xml + "\n", {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
};
