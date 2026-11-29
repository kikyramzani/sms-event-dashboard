import { describe, expect, it } from "vitest";
import { parseDate } from "./calc";
import { buildEvent, defaultEventId, eventPhase, migrateToMultiEvent, scopeFor, validateEventInfo } from "./events";
import { SEED_EVENT_ID, createSeed } from "./seed";
import type { EventInfo } from "./types";

const info = (start: string, end: string, name = "Event"): EventInfo => ({
  name, theme: "", startDate: start, endDate: end, location: "", description: "", revenueBudget: 0, revenueActual: 0,
});
const today = parseDate("2026-11-29");

describe("eventPhase", () => {
  it("follows the dates", () => {
    expect(eventPhase(info("2027-01-21", "2027-03-21"), today)).toBe("persiapan");
    expect(eventPhase(info("2026-11-01", "2026-11-29"), today)).toBe("berlangsung");
    expect(eventPhase(info("2026-06-15", "2026-08-30"), today)).toBe("selesai");
  });
});

describe("scopeFor", () => {
  it("returns only the data of one event", () => {
    const seed = createSeed();
    const extra = { ...seed.items[0], id: "x", eventId: "other" };
    const scope = scopeFor({ ...seed, items: [...seed.items, extra] }, SEED_EVENT_ID);
    expect(scope?.items.some((i) => i.id === "x")).toBe(false);
    expect(scope?.event.name).toBe("Splendor of Harmony");
  });
  it("returns undefined for an unknown event", () => {
    expect(scopeFor(createSeed(), "nope")).toBeUndefined();
  });
});

describe("buildEvent", () => {
  const seed = createSeed();
  const ids = { eventId: "ev_new", itemId: (n: number) => `n${n}` };

  it("uses the standard template when no source event is given", () => {
    const { event, items } = buildEvent({ info: info("2027-06-01", "2027-08-31", "Anniversary 20"), copyItems: true }, seed, ids, "now");
    expect(event.pillars.map((p) => p.id)).toEqual(["talent", "dekorasi", "promosi", "program", "logistik"]);
    expect(items).toHaveLength(0);
  });

  it("copies structure but not dates, actuals or statuses", () => {
    const { event, items } = buildEvent(
      { info: info("2028-01-10", "2028-03-10", "CNY 2028"), templateEventId: SEED_EVENT_ID, copyItems: true },
      seed, ids, "now",
    );
    expect(items).toHaveLength(seed.items.length);
    expect(items.every((i) => i.eventId === event.id)).toBe(true);
    const artist = items.find((i) => i.name === "Artist Performance");
    expect(artist?.budget.amount).toBe(35_000_000);
    expect(artist?.budget.actual).toBe(0);
    expect(artist?.stages).toEqual({});
    expect(artist?.manualStatus).toBe("none");
  });

  it("does not share pillar objects with the template", () => {
    const { event } = buildEvent({ info: info("2028-01-10", "2028-03-10"), templateEventId: SEED_EVENT_ID, copyItems: false }, seed, ids, "now");
    expect(event.pillars[0]).not.toBe(seed.events[0].pillars[0]);
  });
});

describe("validateEventInfo", () => {
  it("requires a name and a valid date range", () => {
    expect(validateEventInfo({ name: "", startDate: "2027-01-01", endDate: "2027-01-02" })).toMatch(/Nama/);
    expect(validateEventInfo({ name: "A", startDate: "2027-02-01", endDate: "2027-01-01" })).toMatch(/selesai/);
    expect(validateEventInfo(info("2027-01-01", "2027-01-02", "A"))).toBeUndefined();
  });
});

describe("defaultEventId", () => {
  it("prefers a running event, then the next upcoming one", () => {
    const base = createSeed().events[0];
    const events = [
      { ...base, id: "done", info: info("2026-06-15", "2026-08-30") },
      { ...base, id: "next", info: info("2027-01-21", "2027-03-21") },
      { ...base, id: "now", info: info("2026-11-20", "2026-12-05") },
    ];
    expect(defaultEventId(events, today)).toBe("now");
    expect(defaultEventId(events.filter((e) => e.id !== "now"), today)).toBe("next");
  });
});

function withoutEventId<T extends { eventId: string }>(x: T): Omit<T, "eventId"> {
  const copy: Partial<T> = { ...x };
  delete copy.eventId;
  return copy as Omit<T, "eventId">;
}

describe("migrateToMultiEvent", () => {
  it("moves single-event data into the first event", () => {
    const seed = createSeed();
    const legacy = {
      event: seed.events[0].info,
      pillars: seed.events[0].pillars,
      settings: { ...seed.events[0].settings, columns: seed.columns },
      items: seed.items.map((i) => withoutEventId(i)),
      assets: seed.assets.map((a) => withoutEventId(a)),
      currentUserId: "u_dimas",
    };
    const out = migrateToMultiEvent(legacy, "now");
    expect(out.events?.[0].info.name).toBe("Splendor of Harmony");
    expect(out.items?.every((i) => i.eventId === SEED_EVENT_ID)).toBe(true);
    expect(out.currentUserId).toBe("u_murfid");
  });
});
