# Blog

The blog at **princerehman.com/blog** is a Jekyll site in this folder. It sits beside the Astro site: Astro builds `dist/`, Jekyll builds `dist/blog/`, and both are published together to the `gh-pages` branch. Nothing runs in GitHub Actions; everything builds on your machine.

- [Writing a post: the drop folder](#writing-a-post-the-drop-folder)
- [Rich media](#rich-media)
- [Publishing](#publishing)
- [Commands](#commands)
- [The theme](#the-theme)
- [Setup (once)](#setup-once)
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

`draft: true` (or `published: false`) keeps the file in the drop folder without publishing it.

**Converted posts stay put.** `blog/_data/drop-manifest.json` remembers each drop's slug, date and post file. Running the converter again skips files that haven't changed. If you edit a dropped file, the same post is rewritten in place, so its address never changes, even if you change the title. If you delete a dropped file, its post stays published. `npm run blog:convert -- --prune` removes posts whose drop file is gone.

Names starting with `_` or `.` are ignored, so `drop/_README.txt` and drafts called `_idea.md` stay out of the blog.

You can also write a post directly in `blog/_posts/` as `YYYY-MM-DD-slug.md` with front matter, the usual Jekyll way. The FleetCommand, ApexNull Racing, Gambit Fighters, papers and gentleman posts are written that way. Don't date a post in the future: Jekyll skips it until that time.

### Republishing articles from LinkedIn

Save the public article page (or several) as HTML, then:

```sh
python3 blog/scripts/import-linkedin.py saved/*.html
```

Each becomes `_posts/<original date>-<slug>.html` with the author's text and formatting kept as published. LinkedIn's wrappers and tracking are removed, redirect links are unwrapped, and images are downloaded into `blog/media/<slug>/`. The post page says "Originally published on LinkedIn on <date>" with a link to the original (`original_url` in front matter). LinkedIn's link-preview cards only display on linkedin.com, so they become plain links.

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

Media paths are relative to the dropped file. Files in the drop are copied to `blog/media/<slug>/`, and their links are rewritten to `/blog/media/<slug>/...`. In a post written straight into `_posts/`, put files in `blog/media/<slug>/` yourself and link `/blog/media/<slug>/file.jpg`. Images from the main site, such as `/images/projects/...`, can be linked directly.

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
2. Commits anything new under `blog/` ("Blog: convert dropped posts"). `--no-commit` skips this and publishes from a dirty tree instead.
3. Builds the Astro site into `dist/`.
4. Builds the blog into `dist/blog/`.
5. Runs the check (below).
6. Publishes `dist/` to `gh-pages` with `scripts/deploy-pages.mjs`. That script replaces the branch's contents with the fresh build of the whole site, so the Astro pages, `CNAME` and `.nojekyll` are always published together with the blog. Nothing else on the site is touched.

Run it from `main`, so each deploy maps to a commit there.

## Commands

| Command | What it does |
| --- | --- |
| `npm run blog:convert` | drop folder to posts (`-- --prune` also removes posts whose drop file is gone) |
| `npm run blog:build` | Astro into `dist/`, then the blog into `dist/blog/` |
| `npm run blog:check` | build, then check (see below) |
| `npm run blog:serve` | preview the blog alone at http://localhost:4000/blog/ with live reload (links into the main site don't resolve here; for those, `blog:build` then `python3 -m http.server -d dist`) |
| `npm run blog:publish` | everything, then publish |
| `npm run blog:vendor` | refresh the vendored Hyperreal 3D files from the Design-Systems repo |
| `npm run test:blog` | the converter's tests (also part of `npm test`) |

The **check** (`blog/scripts/check-blog.mjs`) fails the build if:

- the Astro site didn't build, its navigation has no Blog link, or `CNAME` is missing;
- any post in `_posts/` has no page, or the feed doesn't list it;
- any local link, picture, video, audio or script in any blog page doesn't resolve to a file in the build (links back into the Astro site are checked too);
- any media file the converter copied is missing from the build.

External links (YouTube, Vimeo, other sites) aren't fetched.

## The theme

The theme ("Hyperreal") is this folder's `_layouts/`, `_includes/` and `assets/`, styled with the **Hyperreal 3D** design system:

- `assets/hyperreal-3d/tokens.css` and `bundle.css` are the design system's tokens and component CSS, copied unchanged. The pages use its classes directly: `hyp-nav` for the navigation bar, `hyp-card` for post cards, `hyp-panel` with a floating `hyp-titlebar` for the post page, `hyp-section` and `hyp-row` for the archive and tags, `hyp-btn` for buttons, `hyp-badge` for tags and `hyp-tablist` for the Latest / Archive / Tags switch. Every object is a slab, made of the system's `hyp-m-*` materials.
- `assets/css/blog.css` only lays things out and sets long-form type and media. Every colour in it is a token.
- The **Prism control panel** (the round button bottom left) is on every page, as the system requires. `engine.js`, the colour engine alone, restores the reader's saved mode and hue in `<head>` before the page paints. React and the panel load only when the button is first pressed, so a normal page view costs about 70 KB of CSS and JS before compression and no framework.
- Layouts: `home` (index cards), `post`, `page` (archive, tags), `default`. Includes: `head`, `nav`, `footer`, `post-card`.
- Accessible: a skip link, landmarks, `aria-current` on the current section, visible focus rings, captions and alt text from captions, reduced-motion support, and colour contrast fitted by the design system at AA (AAA from the panel).
- RSS: `/blog/feed.xml` (jekyll-feed). SEO and social tags: jekyll-seo-tag.
- The main site's navigation links to `/blog/`; the blog's navigation links back to Home, About, Work, CV and Contact. Those links live in `_config.yml` under `main_nav`.

To refresh the design system after it changes upstream, run `npm run blog:vendor`. It looks for a Design-Systems checkout beside this repository; set `HYPERREAL_DIR` to point elsewhere.

## Setup (once)

Jekyll needs Ruby 3.1 or newer. macOS ships Ruby 2.6, which is too old, so install Homebrew's:

```sh
brew install ruby
```

The build scripts find Homebrew's Ruby by themselves (or rbenv's, or the folder in `RUBY_BIN`), and on the first build they install the gems into `blog/vendor/bundle/`, which git ignores. You don't need to change your PATH. Node dependencies come from `npm install` as usual.

## How it fits together

```text
blog/
  drop/                   you drop files here (the source of dropped posts)
  _posts/                 posts: converted from drop/, or written by hand
  media/                  pictures, video, audio (copied from drop/, or added by hand)
  _data/drop-manifest.json  which drop file became which post
  _layouts/ _includes/    the theme's templates
  assets/                 Hyperreal 3D (vendored), blog.css, blog.js
  _plugins/rich_media.rb  links on their own line -> players, galleries
  scripts/                convert-drop.mjs, check-blog.mjs, vendor-hyperreal.mjs, import-linkedin.py,
                          diagrams.py (the posts' diagrams), tests
  _config.yml  Gemfile  Gemfile.lock
scripts/blog.mjs          convert / build / check / serve / publish
scripts/deploy-pages.mjs  publishes dist/ to gh-pages (shared with the Astro site)
```
