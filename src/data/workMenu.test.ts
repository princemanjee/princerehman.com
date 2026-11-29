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

  it("never links the private ApexNull Racing repository", () => {
    expect(JSON.stringify(workMenuGroups)).not.toMatch(/wipEout/i);
  });
});
