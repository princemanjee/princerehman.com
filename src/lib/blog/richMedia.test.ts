import { describe, expect, it } from "vitest";
import fixtures from "./richMedia.fixtures.json";
import { firstImage, mediaKinds, parseMediaLine, renderMedia, transformRichMedia } from "./richMedia";

interface Fixture {
  input: string;
  output: string;
  first: string | null;
  kinds: string[];
}

/*
 * richMedia.fixtures.json was recorded from the blog's earlier Jekyll plugin
 * (archive/blog-hyperreal/_plugins/rich_media.rb): each input was run through
 * the plugin and its output saved. Matching it means a post written for the
 * old blog produces the same markup on this one.
 */
describe("rich media matches the recorded output of the earlier plugin", () => {
  (fixtures as Fixture[]).forEach((fixture, i) => {
    const label = JSON.stringify(fixture.input.slice(0, 48));
    it(`case ${i + 1}: ${label}`, () => {
      expect(transformRichMedia(fixture.input)).toBe(fixture.output);
      expect(firstImage(fixture.input)).toBe(fixture.first);
      expect(mediaKinds(fixture.input)).toEqual(fixture.kinds);
    });
  });
});

describe("parseMediaLine", () => {
  it("reads a target and its caption", () => {
    expect(parseMediaLine("photo.jpg | The harbour at dawn")).toEqual(["photo.jpg", "The harbour at dawn"]);
    expect(parseMediaLine("  https://vimeo.com/1084537  ")).toEqual(["https://vimeo.com/1084537", undefined]);
  });

  it("leaves ordinary sentences and non-media files alone", () => {
    expect(parseMediaLine("A sentence that mentions photo.jpg in passing")).toBeNull();
    expect(parseMediaLine("notes.txt")).toBeNull();
    expect(parseMediaLine("")).toBeNull();
  });
});

describe("renderMedia", () => {
  it("uses the privacy-enhanced YouTube player and keeps the start time", () => {
    const html = renderMedia("https://youtu.be/aqz-KE-bpKQ?t=90");
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?start=90"');
    expect(html).toContain('class="media-embed"');
  });

  it("escapes captions", () => {
    expect(renderMedia("photo.jpg", 'A "quoted" <caption>')).toContain(
      "<figcaption>A &quot;quoted&quot; &lt;caption&gt;</figcaption>",
    );
  });

  it("turns any other address into a plain link", () => {
    expect(renderMedia("https://example.com/page")).toBe(
      '<p class="media-link"><a href="https://example.com/page">https://example.com/page</a></p>',
    );
  });
});
