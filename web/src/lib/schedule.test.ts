import { describe, expect, it } from "vitest";
import { parseDate, toIso } from "./calc";
import { createSeed, SEED_EVENT_ID } from "./seed";
import { collectSchedule, eventColor, eventsBetween, monthGrid, nextEvent, prepWindow, runningEvents, startOfWeek } from "./schedule";
import type { EventRecord } from "./types";

const today = parseDate("2026-11-29");
const seed = createSeed();
const base = seed.events[0];
const ev = (id: string, start: string, end: string, extra: Partial<EventRecord> = {}): EventRecord => ({
  ...base, id, createdAt: id, info: { ...base.info, name: id, startDate: start, endDate: end }, ...extra,
});

describe("collectSchedule", () => {
  it("includes event start, stage plans, loading and design deadlines", () => {
    const list = collectSchedule(seed, "2026-11-01", "2027-03-31", today);
    const kinds = new Set(list.map((e) => e.kind));
    expect([...kinds].sort()).toEqual(["design", "event", "loading", "stage"]);
    expect(list.find((e) => e.id === `${SEED_EVENT_ID}_start`)?.date).toBe("2027-01-21");
  });
  it("marks overdue unfinished stages as late and keeps dates sorted", () => {
    const list = collectSchedule(seed, "2026-11-01", "2026-12-31", today);
    expect(list.find((e) => e.title.startsWith("Nego · Barongsai"))?.late).toBe(true);
    expect(list.find((e) => e.title.startsWith("SIPP / PO · Barongsai"))?.done).toBe(true);
    expect(list.map((e) => e.date)).toEqual([...list.map((e) => e.date)].sort());
  });
  it("skips archived events and dates outside the range", () => {
    const archived = { ...seed, events: [{ ...base, archived: true }] };
    expect(collectSchedule(archived, "2026-01-01", "2027-12-31", today)).toHaveLength(0);
    expect(collectSchedule(seed, "2030-01-01", "2030-01-31", today)).toHaveLength(0);
  });
});

describe("prepWindow", () => {
  it("starts at the earliest plan date and ends the day before the event", () => {
    expect(prepWindow(base, seed)).toEqual({ start: "2026-11-20", end: "2027-01-20" });
  });
  it("is undefined when nothing is scheduled before the event", () => {
    expect(prepWindow(ev("empty", "2027-06-01", "2027-06-30"), { items: [], assets: [] })).toBeUndefined();
  });
});

describe("next and running events", () => {
  const events = [ev("past", "2026-06-15", "2026-08-30"), ev("now", "2026-11-20", "2026-12-05"), ev("later", "2027-06-01", "2027-06-30"), ev("soon", "2027-01-21", "2027-03-21")];
  it("picks the upcoming event that starts first", () => {
    expect(nextEvent(events, today)?.id).toBe("soon");
  });
  it("lists events running today", () => {
    expect(runningEvents(events, today).map((e) => e.id)).toEqual(["now"]);
  });
  it("finds events overlapping a range", () => {
    expect(eventsBetween(events, "2027-01-01", "2027-01-31").map((e) => e.id)).toEqual(["soon"]);
  });
});

describe("calendar helpers", () => {
  it("starts weeks on Monday", () => {
    expect(toIso(startOfWeek(parseDate("2026-11-29")))).toBe("2026-11-23");
  });
  it("covers the whole month in full weeks", () => {
    const grid = monthGrid(2027, 0); // January 2027
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(toIso(grid[0][0]) <= "2027-01-01").toBe(true);
    expect(toIso(grid[grid.length - 1][6]) >= "2027-01-31").toBe(true);
  });
  it("gives each event a stable color", () => {
    const events = [ev("a", "2027-01-01", "2027-01-02"), ev("b", "2027-02-01", "2027-02-02")];
    expect(eventColor("a", events)).not.toBe(eventColor("b", events));
    expect(eventColor("a", events)).toBe(eventColor("a", [...events].reverse()));
  });
});
