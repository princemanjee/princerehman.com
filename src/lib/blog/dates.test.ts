import { describe, expect, it } from "vitest";
import {
  formatDayMonth, formatLong, parsePostDate, toIsoInZone, yearMonth, zonedTimeToDate, zoneOffsetMinutes,
} from "./dates";

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

describe("parsePostDate", () => {
  it("reads a date with an offset as that instant", () => {
    expect(iso(parsePostDate("2026-12-14 10:05:00 -0600"))).toBe("2026-12-14T16:05:00.000Z");
    expect(iso(parsePostDate("2026-01-27 21:45:03 +0000"))).toBe("2026-01-27T21:45:03.000Z");
    expect(iso(parsePostDate("2026-12-14T10:05:00-06:00"))).toBe("2026-12-14T16:05:00.000Z");
    expect(iso(parsePostDate("2026-12-14T16:05:00Z"))).toBe("2026-12-14T16:05:00.000Z");
  });

  it("reads a date with no offset as Chicago wall-clock time", () => {
    // Winter: Chicago is six hours behind UTC.
    expect(iso(parsePostDate("2026-12-01"))).toBe("2026-12-01T06:00:00.000Z");
    expect(iso(parsePostDate("2026-12-01 09:30"))).toBe("2026-12-01T15:30:00.000Z");
    // Summer: five hours behind.
    expect(iso(parsePostDate("2026-07-04"))).toBe("2026-07-04T05:00:00.000Z");
  });

  it("returns null for anything it cannot read", () => {
    expect(parsePostDate("next Tuesday")).toBeNull();
    expect(parsePostDate("2026-13-01")).toBeNull();
    expect(parsePostDate(undefined)).toBeNull();
    expect(parsePostDate(20261201)).toBeNull();
  });
});

describe("time zone arithmetic", () => {
  it("knows Chicago's offset in winter and summer", () => {
    expect(zoneOffsetMinutes(new Date("2026-12-30T12:00:00Z"))).toBe(-360);
    expect(zoneOffsetMinutes(new Date("2026-07-04T12:00:00Z"))).toBe(-300);
  });

  it("converts wall time on either side of a daylight-saving change", () => {
    // Clocks go forward on 8 March 2026 at 2:00 in Chicago.
    expect(zonedTimeToDate(2026, 3, 8, 1, 30).toISOString()).toBe("2026-03-08T07:30:00.000Z");
    expect(zonedTimeToDate(2026, 3, 8, 3, 30).toISOString()).toBe("2026-03-08T08:30:00.000Z");
  });
});

describe("addresses and display", () => {
  it("files a post under the Chicago year and month, not UTC's", () => {
    // 11:30 pm on New Year's Eve in Chicago is already January in UTC.
    const late = parsePostDate("2026-12-31 23:30:00 -0600")!;
    expect(late.toISOString()).toBe("2027-01-01T05:30:00.000Z");
    expect(yearMonth(late)).toEqual({ year: "2026", month: "12" });

    // Early on the 1st in UTC is still the previous month in Chicago.
    const early = parsePostDate("2026-02-01 02:00:00 +0000")!;
    expect(yearMonth(early)).toEqual({ year: "2026", month: "01" });
  });

  it("formats dates in the blog's zone", () => {
    const d = parsePostDate("2026-12-30 08:00:00 -0600")!;
    expect(formatLong(d)).toBe("30 December 2026");
    expect(formatDayMonth(d)).toBe("30 December");
    expect(toIsoInZone(d)).toBe("2026-12-30T08:00:00-06:00");
    expect(toIsoInZone(parsePostDate("2026-01-27 21:45:03 +0000")!)).toBe("2026-01-27T15:45:03-06:00");
  });
});
