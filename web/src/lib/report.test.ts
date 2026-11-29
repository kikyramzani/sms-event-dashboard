import { describe, expect, it } from "vitest";
import { parseDate } from "./calc";
import { buildReport, whatsappText } from "./report";
import { SEED_EVENT_ID, createSeed } from "./seed";
import { scopeFor } from "./events";

describe("report", () => {
  const seed = scopeFor(createSeed(), SEED_EVENT_ID)!;
  const today = parseDate("2026-11-29");
  const r = buildReport(seed, today);

  it("counts down to the event start", () => {
    expect(r.daysToGo).toBe(53);
  });
  it("lists the Artist Performance overrun as a decision for management", () => {
    expect(r.decisions.map((d) => d.title)).toContain("Artist Performance");
  });
  it("builds a WhatsApp summary with the key lines", () => {
    const text = whatsappText(seed, r, today, "https://contoh.app/report");
    expect(text).toContain("*Splendor of Harmony");
    expect(text).toContain("H-53");
    expect(text).toContain("Butuh keputusan");
    expect(text).toContain("https://contoh.app/report");
  });
});
