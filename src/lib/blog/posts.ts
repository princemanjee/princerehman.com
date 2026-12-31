/**
 * Queries over the blog collection, shared by the blog's pages and its feed.
 */

import { getCollection, type CollectionEntry } from "astro:content";
import { slugify, truncate } from "./loader";

export type Post = CollectionEntry<"blog">;

export const BLOG = {
  title: "Blog",
  description: "Notes, essays and field reports from P. R. Manjee.",
  author: "P. R. Manjee",
  path: "/blog/",
  feedPath: "/blog/feed.xml",
} as const;

/** Every published post, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog");
  return posts.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.slug.localeCompare(b.data.slug),
  );
}

/** A post's description, or its opening paragraph when it has none. Used by the feed. */
export function summary(post: Post): string {
  return post.data.description || post.data.excerpt;
}

/** The summary cut to a card's length, also used for search and sharing previews. */
export function shortSummary(post: Post): string {
  return post.data.description || truncate(post.data.excerpt);
}

export interface YearGroup {
  year: string;
  posts: Post[];
}

/** Posts grouped by the year in their address, newest year first. */
export function groupByYear(posts: Post[]): YearGroup[] {
  const groups: YearGroup[] = [];
  for (const post of posts) {
    const last = groups[groups.length - 1];
    if (last && last.year === post.data.year) last.posts.push(post);
    else groups.push({ year: post.data.year, posts: [post] });
  }
  return groups;
}

export interface TagGroup {
  /** The tag as written in the first post that uses it. */
  name: string;
  /** Anchor on the tags page: /blog/tags/#<id> */
  id: string;
  posts: Post[];
}

export const tagId = (tag: string): string => slugify(tag) || "tag";

/** Where a tag's posts are listed. */
export const tagHref = (tag: string): string => `/blog/tags/#${tagId(tag)}`;

/** Posts grouped by tag, tags in alphabetical order. */
export function groupByTag(posts: Post[]): TagGroup[] {
  const groups = new Map<string, TagGroup>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const id = tagId(tag);
      const group = groups.get(id) ?? { name: tag, id, posts: [] };
      if (!group.posts.includes(post)) group.posts.push(post);
      groups.set(id, group);
    }
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}
