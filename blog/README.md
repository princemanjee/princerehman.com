# Blog

The blog at **princerehman.com/blog** is part of the main Astro site. The posts live in this folder, the pages that show them live in `src/pages/blog/`, and one `astro build` builds the site and the blog together into `dist/`. It uses the main site's layout, navigation, footer, themes and Prism panel, so it always matches the rest of the site. Nothing runs in GitHub Actions; everything builds on your machine.

The blog was a separate Jekyll site with its own look ("Hyperreal") until December 2026. That version is kept in [`archive/blog-hyperreal/`](../archive/blog-hyperreal/README.md) and on the git branch `blog-hyperreal-jekyll`.

- [Writing a post: the drop folder](#writing-a-post-the-drop-folder)
- [Rich media](#rich-media)
- [Publishing](#publishing)
- [Commands](#commands)
- [The look](#the-look)
- [How it fits together](#how-it-fits-together)

## Writing a post: the drop folder

Put a file in `blog/drop/` and run `npm run blog:publish`. That's the whole workflow.

| You drop | You get |
| --- | --- |
| `My first post.md` | a post from Markdown |
| `2026-12-14-notes.txt` | a post from plain text, dated 14 December 2026 |
| `page.html` | a post from an HTML page (its `<body>`) |
| a folder, e.g. `Trip to Lisbon/` with one text file plus pictures, video and audio | one post, with every media file copied into the blog |
| `photo.jpg` beside a loose text file that mentions it | the picture is copied along with the post |

You don't need front matter. Without it:

- **Title**: the first line, if it's a `# Heading` or a short line with no full stop at the end. Otherwise the file (or folder) name, tidied up.
- **Date**: `YYYY-MM-DD` at the start of the file or folder name. Otherwise the file's modified time at the moment it is first converted.
- **Tags**: a line `Tags: travel, photos` as the first or last line of the text.
- **Address**: `/blog/<year>/<month>/<slug>/`, with the slug made from the title.

Front matter, if you add it, wins:

```markdown
---
title: A title that overrides the first line
date: 2026-12-01
tags: [travel, photos]
description: One line for the card and for search engines.
image: /media/my-slug/cover.jpg
slug: custom-address
draft: true
---
```

`draft: true` (or `published: false`) keeps the file in the drop folder without publishing it. The same two keys work on a post in `_posts/`: the file stays, and the post is left out of the site.

**Converted posts stay put.** `blog/_data/drop-manifest.json` remembers each drop's slug, date and post file. Running the converter again skips files that haven't changed. If you edit a dropped file, the same post is rewritten in place, so its address never changes, even if you change the title. If you delete a dropped file, its post stays published. `npm run blog:convert -- --prune` removes posts whose drop file is gone.

Names starting with `_` or `.` are ignored, so `drop/_README.txt` and drafts called `_idea.md` stay out of the blog.

You can also write a post directly in `blog/_posts/` as `YYYY-MM-DD-slug.md` with front matter. The FleetCommand, ApexNull Racing, Gambit Fighters, papers and gentleman posts are written that way. The slug in the file name is the last part of the post's address. A post dated in the future is left out until a build runs after that time.

A date with no time zone, such as `date: 2026-12-01`, means that day in Chicago (the blog's time zone, set in `src/lib/blog/dates.ts`). A date can also carry its own offset: `date: 2026-12-14 10:05:00 -0600`.

### Republishing articles from LinkedIn

Save the public article page (or several) as HTML, then:

```sh
python3 blog/scripts/import-linkedin.py saved/*.html
```

Each becomes `_posts/<original date>-<slug>.html` with the author's text and formatting kept as published. LinkedIn's wrappers and tracking are removed, redirect links are unwrapped, and images are downloaded into `public/blog/media/<slug>/`. The post page says "Originally published on LinkedIn on <date>" with a link to the original (`original_url` in front matter). LinkedIn's link-preview cards only display on linkedin.com, so they become plain links.

Anything added later goes in a marked box, so readers can tell it from the original:

```html
<!-- update:start -->
<aside class="post-update" aria-label="Update, 14 December 2026"><p class="post-update-label">Update, 14 December 2026</p>
<p>What was added, and why.</p>
</aside>
<!-- update:end -->
```

Re-importing a post rewrites its text but keeps its update boxes, appended at the end. The nine LinkedIn articles on the blog came in this way.

## Rich media

Every kind works in a Markdown or plain text drop. **Put a link or a file name on a line of its own** and it becomes the right player. Add a caption after ` | `.

| Put this on its own line | You get |
| --- | --- |
| `https://www.youtube.com/watch?v=aqz-KE-bpKQ` | YouTube player (privacy-enhanced, no cookies until played) |
| `https://youtu.be/aqz-KE-bpKQ?t=90` | YouTube, starting at 1:30 |
| `https://www.youtube.com/shorts/ID` | YouTube Short, in a tall frame |
| `https://vimeo.com/1084537` | Vimeo player |
| `photo.jpg \| The harbour at dawn` | picture with a caption (`.jpg .png .gif .webp .avif .svg`) |
| `clip.mp4 \| First flight` | video player (`.mp4 .webm .mov .m4v .ogv`) |
| `song.mp3 \| Demo, take 2` | audio player (`.mp3 .m4a .aac .ogg .wav .flac`) |
| `https://example.com/page` | a plain link |

A **gallery** is a block of picture lines between `::: gallery` and `:::`. Each picture opens full size when clicked:

```text
::: gallery
pics/one.jpg | First caption
pics/two.jpg | Second caption
pics/three.jpg
:::
```

**Any embed code or iframe** (maps, forms, slide decks, Spotify, CodePen, social posts) can be pasted as HTML and is kept exactly as written. Leave a blank line before and after it. Iframes are sized to the column automatically. To make a player keep a 16:9 shape, wrap it:

```html
<figure class="media-embed"><iframe src="https://player.example.com/embed/123" title="What it is" allowfullscreen></iframe></figure>
```

Use `style="--ratio: 4 / 3"` on the figure for another shape. Standard Markdown images, `![alt text](photo.jpg)`, and HTML `<video>` and `<audio>` tags also work.

Media paths are relative to the dropped file. Files in the drop are copied to `public/blog/media/<slug>/`, and their links are rewritten to `/blog/media/<slug>/...`. In a post written straight into `_posts/`, put files in `public/blog/media/<slug>/` yourself and link `/blog/media/<slug>/file.jpg`. Images from the main site, such as `/images/projects/...`, can be linked directly.

The first picture in a post becomes its card picture on the index and its social-sharing image, unless you set `image:` in front matter.

Two sample posts show every kind:

- `drop/2000-01-02-a-tour-of-rich-media/`: a folder drop with a single picture, an inline Markdown picture, a gallery, local video, audio, a map iframe and a wrapped player.
- `drop/2000-01-01 Writing a post from a plain text file.txt`: a plain text drop with YouTube, Vimeo, a picture beside it and a plain link.

## Publishing

```sh
npm run blog:publish            # convert, commit new posts, build, check, publish
npm run blog:publish -- --dry-run   # everything except the push to gh-pages
```

`blog:publish` does this, and stops at the first failure:

1. Converts the drop folder.
2. Commits anything new under `blog/` and `public/blog/` ("Blog: convert dropped posts"). `--no-commit` skips this and publishes from a dirty tree instead.
3. Builds the site, blog included, into `dist/`.
4. Runs the check (below).
5. Publishes `dist/` to `gh-pages` with `scripts/deploy-pages.mjs`. That script replaces the branch's contents with the fresh build of the whole site, so the main pages, `CNAME`, `.nojekyll` and the blog are always published together.

Run it from `main`, so each deploy maps to a commit there. A plain `npm run deploy` publishes the blog too, since it is part of the same build; `blog:publish` adds the drop conversion and the check.

## Commands

| Command | What it does |
| --- | --- |
| `npm run blog:convert` | drop folder to posts (`-- --prune` also removes posts whose drop file is gone) |
| `npm run blog:build` | builds the whole site into `dist/`; the blog is `dist/blog/` |
| `npm run blog:check` | build, then check (see below) |
| `npm run blog:serve` | converts the drop folder, then starts the dev server; the blog is at http://localhost:4321/blog/ and reloads as you edit posts |
| `npm run blog:publish` | everything, then publish |
| `npm run test:blog` | the converter's tests (also part of `npm test`) |
| `npm run test:unit` | includes the blog's own tests: rich media, dates and post parsing (`src/lib/blog/*.test.ts`) |

The **check** (`blog/scripts/check-blog.mjs`) fails the build if:

- the site didn't build, its navigation has no Blog link, or `CNAME` is missing;
- any post in `_posts/` has no page, or the feed doesn't list it (drafts and future-dated posts are expected to be absent);
- any local link, picture, video, audio or script in any blog page doesn't resolve to a file in the build (links into the rest of the site are checked too);
- any media file the converter copied is missing from the build.

External links (YouTube, Vimeo, other sites) aren't fetched.

## The look

The blog has no theme of its own. Every page under `/blog/` is wrapped in `src/layouts/BlogLayout.astro`, which wraps the main site's `BaseLayout.astro`. A change to the site's navigation, footer, fonts, tokens or themes reaches the blog with no extra work.

- **Pages** (`src/pages/blog/`): `index.astro` (the latest posts as cards), `archive.astro` (every post by year), `tags.astro` (posts by tag), `[year]/[month]/[slug].astro` (one post) and `feed.xml.ts` (the feed).
- **Components** (`src/components/blog/`): `BlogSubnav` (the Latest / Archive / Tags row), `PostCard`, `PostList` and `TagList`. They use the same glass card, pill and type styles as the Work pages.
- **Post typography** (`src/styles/blog.css`): headings, lists, code, tables, quotes and all the rich media kinds inside a post. Every colour is a site token, so posts follow the theme and the Prism panel.
- **Code blocks** are highlighted at build time. Their colours come from CSS variables in `blog.css`, so they change with the theme.
- **Addresses** are unchanged from the earlier blog: `/blog/<year>/<month>/<slug>/` for posts, plus `/blog/`, `/blog/archive/`, `/blog/tags/` and `/blog/feed.xml`. Tag links point at `/blog/tags/#<tag>`.
- **Feed**: `/blog/feed.xml` is an Atom feed of the thirty newest posts in full, with the same entry ids the earlier blog used, so subscribers see no duplicates.
- **Search and sharing**: each post has its own title, description, canonical link, Open Graph and Twitter tags, and `BlogPosting` structured data. The first picture in a post is its sharing image.

## How it fits together

```text
blog/
  drop/                     you drop files here (the source of dropped posts)
  _posts/                   posts: converted from drop/, or written by hand
  _data/drop-manifest.json  which drop file became which post
  scripts/                  convert-drop.mjs, check-blog.mjs, import-linkedin.py,
                            diagrams.py (the posts' diagrams), tests
public/blog/media/          pictures, video, audio (copied from drop/, or added by hand)
src/content.config.ts       declares the "blog" collection
src/lib/blog/
  loader.ts                 a file in _posts/ -> a post (front matter, address, summary)
  richMedia.ts              links on their own line -> players, galleries
  dates.ts                  dates and addresses in the blog's time zone
  posts.ts                  newest first, by year, by tag
src/layouts/BlogLayout.astro
src/pages/blog/             the pages and the feed
src/components/blog/        the blog's own components
src/styles/blog.css         type and media inside a post
scripts/blog.mjs            convert / build / check / serve / publish
scripts/deploy-pages.mjs    publishes dist/ to gh-pages
archive/blog-hyperreal/     the earlier Jekyll blog and its theme, kept for reference
```

How a post is built: `loader.ts` reads each file in `_posts/`. For Markdown it first expands lone media lines and galleries (`richMedia.ts`), then hands the text to Astro's Markdown renderer. An `.html` post is used as written. The post's year and month come from its date and its slug from its file name, which together give its address.
