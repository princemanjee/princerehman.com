/**
 * Dates for the blog.
 *
 * Posts carry a date in front matter, written either with an offset
 * ("2026-12-14 10:05:00 -0600") or without one ("2026-12-01"). A date with
 * no offset means that wall-clock time in the blog's time zone. Addresses
 * (/blog/<year>/<month>/<slug>/) and the dates shown on the page are also
 * read in that zone, so a post published late in the evening in Chicago does
 * not move to the next day or month because the build ran in UTC.
 */

export const BLOG_TZ = "America/Chicago";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(tz: string): Intl.DateTimeFormat {
  let f = formatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(tz, f);
  }
  return f;
}

/** The wall-clock reading of an instant in a time zone. */
export function zonedParts(date: Date, tz: string = BLOG_TZ): ZonedParts {
  const out: Record<string, number> = {};
  for (const part of formatter(tz).formatToParts(date)) {
    if (part.type !== "literal") out[part.type] = Number(part.value);
  }
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hour: out.hour,
    minute: out.minute,
    second: out.second,
  };
}

/** Minutes east of UTC for an instant in a time zone (Chicago in winter: -360). */
export function zoneOffsetMinutes(date: Date, tz: string = BLOG_TZ): number {
  const p = zonedParts(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/** The instant at which a time zone's clocks show the given wall time. */
export function zonedTimeToDate(
  year: number, month: number, day: number,
  hour = 0, minute = 0, second = 0,
  tz: string = BLOG_TZ,
): Date {
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  // Two passes settle the offset across a daylight-saving change.
  let guess = wall - zoneOffsetMinutes(new Date(wall), tz) * 60000;
  guess = wall - zoneOffsetMinutes(new Date(guess), tz) * 60000;
  return new Date(guess);
}

const DATE_RE =
  /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[Tt\s]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2}|[+-]\d{2})?$/;

/**
 * Read a front matter date. Returns null when it cannot be read.
 * Accepts "YYYY-MM-DD", "YYYY-MM-DD HH:MM[:SS]" and either with a trailing
 * "Z", "+HHMM", "+HH:MM" or "+HH" offset, with a space or "T" between.
 */
export function parsePostDate(value: unknown, tz: string = BLOG_TZ): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== "string") return null;
  const m = value.trim().match(DATE_RE);
  if (!m) return null;
  const [, y, mo, d, h = "0", mi = "0", s = "0", zone] = m;
  const nums = [y, mo, d, h, mi, s].map(Number) as [number, number, number, number, number, number];
  if (nums[1] < 1 || nums[1] > 12 || nums[2] < 1 || nums[2] > 31) return null;
  if (!zone) return zonedTimeToDate(...nums, tz);
  let offset = 0;
  if (zone !== "Z") {
    const sign = zone[0] === "-" ? -1 : 1;
    const digits = zone.slice(1).replace(":", "");
    offset = sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4) || "0"));
  }
  const utc = Date.UTC(nums[0], nums[1] - 1, nums[2], nums[3], nums[4], nums[5]) - offset * 60000;
  return new Date(utc);
}

const pad = (n: number): string => String(n).padStart(2, "0");

/** "30 December 2026" */
export function formatLong(date: Date, tz: string = BLOG_TZ): string {
  const p = zonedParts(date, tz);
  return `${p.day} ${MONTHS[p.month - 1]} ${p.year}`;
}

/** "30 December" */
export function formatDayMonth(date: Date, tz: string = BLOG_TZ): string {
  const p = zonedParts(date, tz);
  return `${p.day} ${MONTHS[p.month - 1]}`;
}

/** "2026-12-30T08:00:00-06:00", the instant written in the blog's zone. */
export function toIsoInZone(date: Date, tz: string = BLOG_TZ): string {
  const p = zonedParts(date, tz);
  const off = zoneOffsetMinutes(date, tz);
  const sign = off < 0 ? "-" : "+";
  const abs = Math.abs(off);
  return (
    `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}

/** The year and two-digit month a post's address is filed under. */
export function yearMonth(date: Date, tz: string = BLOG_TZ): { year: string; month: string } {
  const p = zonedParts(date, tz);
  return { year: String(p.year), month: pad(p.month) };
}
