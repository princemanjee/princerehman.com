import { describe, it, expect } from "vitest";
import { blogMenuLinks } from "./blogMenu";

/** `count` posts, newest first, the order getPosts returns. */
const posts = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    data: { title: `Post ${count - i}`, url: `/blog/2026/12/post-${count - i}/` },
  }));

const more = { label: "More articles", href: "/blog/" };

describe("blog menu", () => {
  it("lists the 10 newest of 12 posts, then More articles", () => {
    const links = blogMenuLinks(posts(12));
    expect(links.map((l) => l.label)).toEqual([
      "Post 12", "Post 11", "Post 10", "Post 9", "Post 8",
      "Post 7", "Post 6", "Post 5", "Post 4", "Post 3",
      "More articles",
    ]);
    expect(links[0]).toEqual({ label: "Post 12", href: "/blog/2026/12/post-12/" });
    expect(links[10]).toEqual(more);
  });

  it("lists all of 3 posts, then More articles", () => {
    const links = blogMenuLinks(posts(3));
    expect(links.map((l) => l.label)).toEqual(["Post 3", "Post 2", "Post 1", "More articles"]);
    expect(links[3]).toEqual(more);
  });
});
