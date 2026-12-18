// node --test blog/scripts/convert-drop.test.mjs  (npm run test:blog)
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { analyse, convert, humanize, slugify } from "./convert-drop.mjs";

function sandbox() {
  const root = mkdtempSync(path.join(os.tmpdir(), "blog-drop-test-"));
  const paths = {
    drop: path.join(root, "drop"),
    posts: path.join(root, "_posts"),
    media: path.join(root, "media"),
    manifest: path.join(root, "_data", "drop-manifest.json"),
  };
  mkdirSync(paths.drop, { recursive: true });
  return { root, paths, run: (o = {}) => convert({ quiet: true, paths, ...o }) };
}
const posts = (p) => (existsSync(p.posts) ? readdirSync(p.posts).sort() : []);

test("slugify and humanize", () => {
  assert.equal(slugify("Café & Crème: a Test!"), "cafe-and-creme-a-test");
  assert.equal(humanize("2026-01-02-my_first-post.txt"), "My first post");
});

test("title from heading, short first line, or file name; tags line", () => {
  assert.equal(analyse("x.md", "# Hello world\n\nBody").title, "Hello world");
  const t = analyse("x.txt", "A plain title\n\nSome text.\n\nTags: one, two\n");
  assert.equal(t.title, "A plain title");
  assert.deepEqual(t.tags, ["one", "two"]);
  assert.ok(!t.body.includes("Tags:"));
  const h = analyse("x.md", "# Heading\n\nTags: a\n\nBody");
  assert.deepEqual(h.tags, ["a"]);
  assert.equal(analyse("my-notes.txt", "This first line is a full sentence that ends with a period.\n").title, "My notes");
  const fm = analyse("x.md", "---\ntitle: From FM\ntags: [x, y]\n---\nBody\n");
  assert.equal(fm.title, "From FM");
  assert.deepEqual(fm.tags, ["x", "y"]);
  const html = analyse("p.html", "<html><head><title>Doc</title></head><body><h1>Big</h1><p>Hi</p><script>x()</script></body></html>");
  assert.equal(html.title, "Big");
  assert.ok(html.html && html.body.includes("<p>Hi</p>") && !html.body.includes("x()"));
});

test("converts a loose file with dated name and referenced media", () => {
  const { paths, run } = sandbox();
  writeFileSync(path.join(paths.drop, "2025-03-04-trip.md"), "# My trip\n\nphoto.jpg | Caption\n\n![x](photo.jpg)\n");
  writeFileSync(path.join(paths.drop, "photo.jpg"), "jpg");
  writeFileSync(path.join(paths.drop, "unused.png"), "png");
  const r = run();
  assert.deepEqual(r.created, ["2025-03-04-my-trip.md"]);
  const out = readFileSync(path.join(paths.posts, "2025-03-04-my-trip.md"), "utf8");
  assert.match(out, /^---\ntitle: "My trip"\ndate: 2025-03-04 09:00:00/);
  assert.match(out, /\/blog\/media\/my-trip\/photo\.jpg \| Caption/);
  assert.match(out, /!\[x\]\(\/blog\/media\/my-trip\/photo\.jpg\)/);
  assert.ok(existsSync(path.join(paths.media, "my-trip", "photo.jpg")));
  assert.ok(!existsSync(path.join(paths.media, "my-trip", "unused.png")));
});

test("folder items copy all their media", () => {
  const { paths, run } = sandbox();
  const dir = path.join(paths.drop, "Gallery day");
  mkdirSync(path.join(dir, "pics"), { recursive: true });
  writeFileSync(path.join(dir, "post.txt"), "Gallery day\n\n::: gallery\npics/a.jpg\n:::\n");
  writeFileSync(path.join(dir, "pics", "a.jpg"), "a");
  writeFileSync(path.join(dir, "clip.mp4"), "v");
  run();
  assert.ok(existsSync(path.join(paths.media, "gallery-day", "pics", "a.jpg")));
  assert.ok(existsSync(path.join(paths.media, "gallery-day", "clip.mp4")));
  const [post] = posts(paths);
  assert.match(readFileSync(path.join(paths.posts, post), "utf8"), /\/blog\/media\/gallery-day\/pics\/a\.jpg/);
});

test("re-running is stable: unchanged skipped, edits keep the URL, prune removes", () => {
  const { paths, run } = sandbox();
  const src = path.join(paths.drop, "notes.txt");
  writeFileSync(src, "First title\n\nBody one.\n");
  const old = new Date("2024-05-06T10:00:00");
  utimesSync(src, old, old);
  run();
  const before = posts(paths);
  assert.equal(before.length, 1);
  assert.match(before[0], /^2024-05-06-first-title\.md$/);

  assert.equal(run().unchanged.length, 1);

  // Edit the title and touch the file: the slug and date stay.
  writeFileSync(src, "A brand new title\n\nBody two.\n");
  const r = run();
  assert.deepEqual(r.updated, before);
  assert.deepEqual(posts(paths), before);
  const out = readFileSync(path.join(paths.posts, before[0]), "utf8");
  assert.match(out, /title: "A brand new title"/);
  assert.match(out, /date: 2024-05-06/);

  // Deleting the source keeps the post unless --prune.
  rmSync(src);
  assert.deepEqual(run().orphaned, before);
  assert.deepEqual(posts(paths), before);
  assert.deepEqual(run({ prune: true }).pruned, before);
  assert.deepEqual(posts(paths), []);
});

test("duplicate titles get distinct slugs; drafts and _files are skipped", () => {
  const { paths, run } = sandbox();
  writeFileSync(path.join(paths.drop, "a.md"), "# Same\n\nA\n");
  writeFileSync(path.join(paths.drop, "b.md"), "# Same\n\nB\n");
  writeFileSync(path.join(paths.drop, "c.md"), "---\ndraft: true\n---\n# Draft\n");
  writeFileSync(path.join(paths.drop, "_notes.md"), "# Ignored\n");
  run();
  const names = posts(paths).map((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, ""));
  assert.deepEqual(names.sort(), ["same-2.md", "same.md"]);
});
