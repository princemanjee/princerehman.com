import { describe, expect, it } from "vitest";
import { plainText, readingMinutes, resolveImage, slugify, splitFrontMatter, truncate } from "./loader";

describe("splitFrontMatter", () => {
  it("separates YAML front matter from the body", () => {
    const { data, body } = splitFrontMatter(
      '---\ntitle: "Tick off boxes"\ndate: 2026-12-28 08:00:00 -0600\ntags: [life, productivity]\n---\n\nBig goals.\n',
    );
    expect(data.title).toBe("Tick off boxes");
    expect(data.tags).toEqual(["life", "productivity"]);
    expect(body).toBe("\nBig goals.\n");
  });

  it("keeps dates as text so they are read in the blog's time zone", () => {
    expect(splitFrontMatter("---\ndate: 2026-12-01\n---\nx").data.date).toBe("2026-12-01");
    expect(splitFrontMatter("---\ndate: 2026-12-14 10:05:00 -0600\n---\nx").data.date).toBe("2026-12-14 10:05:00 -0600");
  });

  it("reads the escapes the drop converter and the LinkedIn importer write", () => {
    const { data } = splitFrontMatter('---\ntitle: "The End of the \\u201cPrivate\\u201d Data Center"\npublished: false\n---\n');
    expect(data.title).toBe("The End of the \u201cPrivate\u201d Data Center");
    expect(data.published).toBe(false);
  });

  it("treats a file with no front matter as all body", () => {
    expect(splitFrontMatter("# Hello\n\n---\n\nText")).toEqual({ data: {}, body: "# Hello\n\n---\n\nText" });
    expect(splitFrontMatter("\uFEFFplain")).toEqual({ data: {}, body: "plain" });
  });
});

describe("text helpers", () => {
  it("slugifies titles and tags", () => {
    expect(slugify("AI agents")).toBe("ai-agents");
    expect(slugify("ApexNull Racing")).toBe("apexnull-racing");
    expect(slugify("  Café & Crème!  ")).toBe("cafe-creme");
    expect(slugify("how-to")).toBe("how-to");
  });

  it("turns rendered HTML into plain text without gluing or splitting words", () => {
    expect(plainText("<p>Dropped into <code>blog/drop/</code>: done.</p><p>Next</p>")).toBe(
      "Dropped into blog/drop/: done. Next",
    );
    expect(plainText("<p>Tom &amp; Jerry&#39;s &ldquo;show&rdquo;</p><script>x()</script>")).toBe(
      "Tom & Jerry's \u201cshow\u201d",
    );
  });

  it("truncates to a whole length including the ellipsis", () => {
    expect(truncate("short")).toBe("short");
    const long = truncate("word ".repeat(60).trim());
    expect(long.length).toBeLessThanOrEqual(180);
    expect(long.endsWith("...")).toBe(true);
  });

  it("estimates reading time at 220 words a minute", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(219).trim())).toBe(1);
    expect(readingMinutes("word ".repeat(750).trim())).toBe(4);
  });
});

describe("resolveImage", () => {
  it("serves blog pictures from /blog/media/", () => {
    expect(resolveImage("/media/apexnull/racing.webp")).toBe("/blog/media/apexnull/racing.webp");
    expect(resolveImage("/blog/media/x/cover.jpg")).toBe("/blog/media/x/cover.jpg");
  });

  it("leaves pictures from the main site and from other sites alone", () => {
    expect(resolveImage("/images/projects/apexnull.webp")).toBe("/images/projects/apexnull.webp");
    expect(resolveImage("https://example.com/a.png")).toBe("https://example.com/a.png");
    expect(resolveImage(undefined)).toBeUndefined();
    expect(resolveImage(null)).toBeUndefined();
  });
});
