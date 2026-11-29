import { describe, expect, it } from "vitest";
import { parseDate } from "./calc";
import { agenda, attentionList, buildItemViews, deliveryFunnel, loadingSchedule, statusCounts } from "./derive";
import { SEED_EVENT_ID, createSeed } from "./seed";
import { scopeFor } from "./events";

const today = parseDate("2026-11-29");
const seed = scopeFor(createSeed(), SEED_EVENT_ID)!;
const views = buildItemViews(seed, today);

describe("derived dashboard data", () => {
  it("flags talent items whose Nego plan (27 Nov) passed", () => {
    const barongsai = views.find((v) => v.item.name.startsWith("Barongsai"));
    expect(barongsai?.overdue.map((o) => o.stageId)).toEqual(["spl", "nego"]);
  });

  it("puts Artist Performance over budget (Rp64 jt of Rp35 jt)", () => {
    const list = attentionList(views, seed.assets, "head_ep", today);
    expect(list.some((a) => a.kind === "budget" && a.title === "Artist Performance")).toBe(true);
  });

  it("shows design approvals only to the approving role", () => {
    const spv = attentionList(views, seed.assets, "spv_design", today).filter((a) => a.kind === "approval");
    const staff = attentionList(views, seed.assets, "staff_event", today).filter((a) => a.kind === "approval");
    expect(spv.map((a) => a.targetId)).toContain("as_kv");
    expect(staff).toHaveLength(0);
  });

  it("orders blocked and late items first", () => {
    const list = attentionList(views, seed.assets, "head_ep", today);
    expect(list[0].kind).toBe("late");
  });

  it("counts SIPP as done for the 11 talent and decoration items", () => {
    const sipp = deliveryFunnel(views).find((r) => r.label === "Input SIPP / PO");
    expect(sipp?.done).toBe(11);
  });

  it("lists upcoming plan dates within the window", () => {
    const week = agenda(views, today, 7);
    expect(week.every((e) => e.date >= "2026-11-29" && e.date <= "2026-12-05")).toBe(true);
    expect(week.length).toBeGreaterThan(0);
  });

  it("groups the loading schedule by date", () => {
    const groups = loadingSchedule(views);
    expect(groups[0].date <= groups[groups.length - 1].date).toBe(true);
    expect(groups.find((g) => g.date === "2027-01-21")?.entries.length).toBeGreaterThanOrEqual(3);
  });

  it("counts statuses for active items", () => {
    const c = statusCounts(views);
    expect(c.total).toBe(seed.items.length);
    expect(c.in_progress + c.not_started + c.done + c.blocked + c.waiting).toBe(c.total);
  });
});
