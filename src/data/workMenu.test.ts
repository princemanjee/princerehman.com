import { describe, it, expect } from "vitest";
import { workMenuGroups } from "./workMenu";
import { projects } from "./projects";

describe("work menu", () => {
  const all = workMenuGroups.flatMap((g) => g.links);

  it("lists every recent project", () => {
    const labels = workMenuGroups.find((g) => g.heading === "Recent projects")!.links.map((l) => l.label);
    expect(labels).toEqual(expect.arrayContaining(projects.map((p) => p.name)));
    expect(labels).toContain("TakeDown");
  });

  it("gives every link a destination", () => {
    for (const l of all) expect(l.href, l.label).toBeTruthy();
  });

  it("marks only off-site links as external", () => {
    for (const l of all) expect(l.external, l.label).toBe(/^https?:\/\//.test(l.href));
  });

  const group = (heading: string) => workMenuGroups.find((g) => g.heading === heading)?.links;

  it("lists the three papers under Research", () => {
    expect(group("Research")?.map((l) => [l.label, l.href])).toEqual([
      ["Photonic Computing", "https://cv.princerehman.com/PhotonicComputing/"],
      ["The Panopticon Paradigm", "https://cv.princerehman.com/PanopticonParadigm/"],
      ["Reasoning Strategies for AI Decision Making", "https://cv.princerehman.com/EngineeredPromptLibrary/"],
    ]);
  });

  it("puts Writing, with Substack and Poetry, directly after Research", () => {
    const headings = workMenuGroups.map((g) => g.heading);
    expect(headings).not.toContain("Papers");
    expect(headings.indexOf("Writing")).toBe(headings.indexOf("Research") + 1);
    expect(group("Writing")?.map((l) => [l.label, l.href, l.meta])).toEqual([
      ["Substack", "https://princerehman.substack.com", "All research papers, published"],
      ["Poetry", "https://cv.princerehman.com/Poetry/", "Prince's Prose"],
    ]);
  });

  it("never links the private ApexNull Racing repository", () => {
    expect(JSON.stringify(workMenuGroups)).not.toMatch(/wipEout/i);
  });
});
