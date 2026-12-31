import { describe, it, expect } from "vitest";
import { projects, projectsWithPages, projectPagePath } from "./projects";

describe("projects data", () => {
  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every project somewhere to send the reader", () => {
    for (const p of projects) {
      expect(Boolean(p.homepageUrl || p.page), p.slug).toBe(true);
    }
  });

  it("gives a project with no homepage a page on this site", () => {
    for (const p of projects.filter((x) => !x.homepageUrl)) {
      expect(projectPagePath(p), p.slug).toBe(`/work/projects/${p.slug}`);
    }
  });

  it("never links the private ApexNull Racing repository", () => {
    const apex = projects.find((p) => p.slug === "apexnull");
    expect(apex?.repoUrl).toBeUndefined();
    expect(JSON.stringify(apex)).not.toMatch(/github\.com/i);
  });

  it("only links GitHub repositories under princemanjee", () => {
    for (const p of projects.filter((x) => x.repoUrl)) {
      expect(p.repoUrl, p.slug).toMatch(/^https:\/\/github\.com\/princemanjee\//);
    }
  });

  it("builds pages for ApexNull Racing and Element Snip", () => {
    expect(projectsWithPages.map((p) => p.slug).sort()).toEqual(["apexnull", "element-snip"]);
  });

  it("links Gambit Fighters to the live game and never to its private repository", () => {
    const g = projects.find((p) => p.slug === "gambit-fighters");
    expect(g?.homepageUrl).toBe("https://gambit.port0.org");
    expect(g?.repoUrl).toBeUndefined();
    expect(JSON.stringify(g)).not.toMatch(/github\.com/i);
  });

  it("links DeskCam to its page and names no other product", () => {
    const d = projects.find((p) => p.slug === "deskcam");
    expect(d?.homepageUrl).toBe("https://cv.princerehman.com/DeskCam/");
    expect(d?.repoUrl).toBe("https://github.com/princemanjee/DeskCam");
    expect(JSON.stringify(d)).not.toMatch(/zoom|discord|skype|slack|webex|\bteams\b|\bobs\b/i);
  });
});
