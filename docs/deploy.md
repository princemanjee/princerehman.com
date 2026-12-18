# Deploy

The site is built locally and the output is pushed to the `gh-pages` branch, which GitHub Pages serves at `princerehman.com`. Nothing builds on GitHub: there is no Actions workflow, by choice.

## Publishing

From a clean working tree on the commit you want live (normally `main`):

```bash
npm run deploy
```

`scripts/deploy-pages.mjs` then:

1. Refuses to run if the working tree has uncommitted changes, so every deploy maps to a commit. The deploy commit message records the source branch and SHA.
2. Runs `npx astro build` (deliberately skipping the prebuild resume sync), then builds the Jekyll blog into `dist/blog/` (see [blog/README.md](../blog/README.md); it needs Homebrew's Ruby).
3. Checks that `dist/index.html`, `dist/CNAME` and `dist/blog/index.html` exist. Publishing without `CNAME` would drop the custom domain, and publishing without the blog would take `/blog` down, so it stops instead.
4. Writes `dist/.nojekyll`, so Pages serves `_astro/` and other underscore paths.
5. Copies `dist/` into a temporary checkout of `gh-pages`, commits, and pushes. If nothing changed it says so and pushes nothing.

Pages updates within a minute or two of the push.

For new blog posts, `npm run blog:publish` is the one command: it converts `blog/drop/`, commits the new posts, builds both sites, checks every post and link, then runs this script with `--no-build`.

| Flag | Effect |
|---|---|
| `--sync` | Run `sync:resume` first so the CV picks up `JobApplyFramework/Assets/resume.json`. If resume data changed, also run `npm run resume:pdf` so the downloadable PDF matches |
| `--no-build` | Publish the existing `dist/` as is |
| `--allow-dirty` | Publish even with uncommitted changes |
| `--dry-run` | Build and stage the deploy commit, but do not push |

Resume sync is opt-in on deploy because a local build can see the canonical resume source, and syncing silently would ship unreviewed CV content.

## Who pushes

In the fleet workflow, task branches are built and committed in their own worktree and never pushed to `main` by the agent that built them. The First Mate merges and pushes; the live site changes when `npm run deploy` publishes that commit.

## Domain

- The domain is registered at Squarespace and points at GitHub Pages. First-time DNS and Pages setup is in `SETUP.md`.
- `public/CNAME` holds `princerehman.com` and is copied into every build.
- `cv.princerehman.com` is a different site (the `princemanjee.github.io` user site) and is not deployed from here.

## The CV gateway

The Adaptive CV's job-description matching calls a Cloudflare Worker in `gateway/`, which holds the Anthropic API key, rate-limits per IP and caches results in KV. It deploys on its own:

```bash
npm run gateway:deploy
```

Full setup (Wrangler login, KV namespace, secrets) is in `gateway/README.md`. When the gateway is down (502) or rate-limited (429), the CV falls back to its client-side archive match (`src/lib/cv-archive-match.ts`); see `src/lib/cv-claude-fallback.ts`.
