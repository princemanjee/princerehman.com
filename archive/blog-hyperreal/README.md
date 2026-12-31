# Archived: the Hyperreal blog (Jekyll)

This folder holds the blog as it was until December 2026: a Jekyll site with its own theme, "Hyperreal", built on the Hyperreal 3D design system. It was built into `dist/blog/` beside the Astro site.

The blog is now part of the Astro site and uses the main site's look. See [blog/README.md](../../blog/README.md). Nothing in this folder is built or published.

## What is here

| Path | What it is |
| --- | --- |
| `_layouts/`, `_includes/` | the theme's templates: `default`, `home`, `post`, `page`, and the head, nav, footer and post card |
| `assets/hyperreal-3d/` | the vendored design system: tokens, component CSS, the colour engine and the Prism panel bundle |
| `assets/css/blog.css`, `assets/js/blog.js` | the theme's own layout, long-form type and behaviour |
| `_plugins/rich_media.rb` | links on their own line become players and galleries. Ported to `src/lib/blog/richMedia.ts`, which is tested against this plugin's recorded output |
| `_config.yml`, `Gemfile`, `Gemfile.lock` | the Jekyll configuration and its gems |
| `index.html`, `archive.html`, `tags/`, `404.html` | the index, archive, tags and not-found pages |
| `vendor-hyperreal.mjs` | the script that refreshed `assets/hyperreal-3d/` from the Design-Systems repository |

The posts and their media were not archived, because the current blog uses the same files: `blog/_posts/` and `public/blog/media/` (formerly `blog/media/`).

## Seeing it again

The git branch `blog-hyperreal-jekyll` stays at the last commit where this was the live blog, with every file in its original place:

```sh
git worktree add ../princerehman-hyperreal blog-hyperreal-jekyll
cd ../princerehman-hyperreal
npm install
npm run blog:serve      # needs Ruby 3.1 or newer; the blog is at http://localhost:4000/blog/
```

## Reusing the look

The look is the three stylesheets, loaded in this order: `assets/hyperreal-3d/tokens.css`, `assets/hyperreal-3d/bundle.css`, then `assets/css/blog.css`. The templates show which classes go where: `hyp-nav` for the navigation bar, `hyp-card` for post cards, `hyp-panel` with a `hyp-titlebar` for the post page, `hyp-section` and `hyp-row` for the archive and tags, `hyp-btn` for buttons and `hyp-badge` for tags.
