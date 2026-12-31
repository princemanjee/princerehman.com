/**
 * Content collections.
 *
 * blog: one entry per post in blog/_posts (Markdown or HTML with optional
 * YAML front matter). See blog/README.md for how to write a post and
 * src/lib/blog/loader.ts for how a file becomes an entry.
 */

import { defineCollection, z } from "astro:content";
import { blogLoader } from "./lib/blog/loader";

const blog = defineCollection({
  loader: blogLoader({ dir: "blog/_posts" }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    slug: z.string(),
    year: z.string(),
    month: z.string(),
    /** Site path of the post page: /blog/<year>/<month>/<slug>/ */
    url: z.string(),
    tags: z.array(z.string()).default([]),
    description: z.string().optional(),
    /** The post's opening paragraph as plain text, used when it has no description. */
    excerpt: z.string().default(""),
    /** Card and sharing picture: a site path or a full URL. */
    image: z.string().optional(),
    originalUrl: z.string().optional(),
    originalSite: z.string().optional(),
    mediaKinds: z.array(z.string()).default([]),
    minutes: z.number().int().positive(),
    format: z.enum(["md", "html"]),
  }),
});

export const collections = { blog };
