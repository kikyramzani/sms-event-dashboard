import { describe, expect, it } from "vitest";
import {
  budgetLevel, currentStage, daysBetween, deriveStatus, dueSoonStage, itemBudgetRatio, itemProgress,
  overallProgress, overdueStages, parseDate, pillarProgress, summarizeBudget, targetAt, toIso,
} from "./calc";
import { createSeed } from "./seed";
import type { Item, Pillar } from "./types";

const pillar: Pillar = {
  id: "p", name: "Test", icon: "box", color: "blue", weight: 50, archived: false,
  stages: [{ id: "a", name: "A", weight: 30 }, { id: "b", name: "B", weight: 70 }],
};

function makeItem(stages: Item["stages"], extra: Partial<Item> = {}): Item {
  return {
    id: "i", eventId: "e", pillarId: "p", subProgram: "CNY", name: "Item", stages, manualStatus: "none", archived: false,
    updatedAt: "2026-11-29", budget: { qty: 1, unit: "Lot", unitPrice: 100, amount: 100, committed: 0, actual: 0, payment: "belum" },
    ...extra,
  };
}

describe("dates", () => {
  it("round-trips ISO dates", () => {
    expect(toIso(parseDate("2027-01-21"))).toBe("2027-01-21");
  });
  it("counts whole days between dates", () => {
    expect(daysBetween(parseDate("2026-11-29"), parseDate("2027-01-21"))).toBe(53);
  });
});

describe("itemProgress", () => {
  it("sums the weights of stages that have an actual date", () => {
    expect(itemProgress(makeItem({ a: { actualDate: "2026-11-20" } }), pillar)).toBeCloseTo(0.3);
  });
  it("returns 0 without a pillar", () => {
    expect(itemProgress(makeItem({}), undefined)).toBe(0);
  });
});

describe("deriveStatus", () => {
  it("is not started when nothing is done", () => {
    expect(deriveStatus(makeItem({}), pillar)).toBe("not_started");
  });
  it("is in progress after the first actual date", () => {
    expect(deriveStatus(makeItem({ a: { actualDate: "2026-11-20" } }), pillar)).toBe("in_progress");
  });
  it("is done when every stage is done, even if it was blocked", () => {
    const it2 = makeItem({ a: { actualDate: "x" }, b: { actualDate: "y" } }, { manualStatus: "blocked" });
    expect(deriveStatus(it2, pillar)).toBe("done");
  });
  it("respects manual blocked and waiting", () => {
    expect(deriveStatus(makeItem({}, { manualStatus: "blocked" }), pillar)).toBe("blocked");
    expect(deriveStatus(makeItem({}, { manualStatus: "waiting" }), pillar)).toBe("waiting");
  });
});

describe("stage alerts", () => {
  const today = parseDate("2026-11-29");
  it("lists stages past their plan date without an actual date", () => {
    const it2 = makeItem({ a: { planDate: "2026-11-27" }, b: { planDate: "2026-11-20", actualDate: "2026-11-21" } });
    const late = overdueStages(it2, pillar, today);
    expect(late).toHaveLength(1);
    expect(late[0]).toMatchObject({ stageId: "a", days: -2 });
  });
  it("finds a stage due within the window", () => {
    const it2 = makeItem({ a: { planDate: "2026-12-01" } });
    expect(dueSoonStage(it2, pillar, today, 3)?.days).toBe(2);
    expect(dueSoonStage(it2, pillar, today, 1)).toBeUndefined();
  });
  it("returns the first unfinished stage as current", () => {
    expect(currentStage(makeItem({ a: { actualDate: "x" } }), pillar)?.id).toBe("b");
  });
});

describe("pillar and overall progress", () => {
  const other: Pillar = { ...pillar, id: "q", weight: 50 };
  const items = [
    makeItem({ a: { actualDate: "x" }, b: { actualDate: "y" } }, { id: "1" }),
    makeItem({}, { id: "2" }),
    makeItem({ a: { actualDate: "x" }, b: { actualDate: "y" } }, { id: "3", archived: true }),
    makeItem({ a: { actualDate: "x" } }, { id: "4", pillarId: "q" }),
  ];
  it("averages active items and ignores archived ones", () => {
    expect(pillarProgress(pillar, items)).toBeCloseTo(0.5);
  });
  it("weights pillars", () => {
    expect(overallProgress([pillar, other], items)).toBeCloseTo((0.5 * 50 + 0.3 * 50) / 100);
  });
  it("ignores pillars without items", () => {
    const empty: Pillar = { ...pillar, id: "z", weight: 100 };
    expect(overallProgress([pillar, empty], items)).toBeCloseTo(0.5);
  });
});

describe("targetAt", () => {
  const curve = [{ daysBefore: 60, percent: 30 }, { daysBefore: 30, percent: 70 }, { daysBefore: 1, percent: 100 }];
  it("interpolates between points", () => {
    expect(targetAt(curve, 45)).toBeCloseTo(0.5);
  });
  it("clamps outside the curve", () => {
    expect(targetAt(curve, 200)).toBeCloseTo(0.3);
    expect(targetAt(curve, -5)).toBe(1);
  });
  it("handles an empty curve", () => {
    expect(targetAt([], 10)).toBe(0);
  });
});

describe("budget", () => {
  it("classifies usage levels", () => {
    expect(budgetLevel(0.5, 100, 0.8)).toBe("ok");
    expect(budgetLevel(0.85, 100, 0.8)).toBe("warn");
    expect(budgetLevel(1.2, 100, 0.8)).toBe("over");
    expect(budgetLevel(0, 0, 0.8)).toBe("none");
  });
  it("uses the larger of committed and actual per item", () => {
    const items = [
      makeItem({}, { budget: { qty: 1, unit: "x", unitPrice: 100, amount: 100, committed: 60, actual: 40, payment: "dp" } }),
      makeItem({}, { budget: { qty: 1, unit: "x", unitPrice: 100, amount: 100, committed: 0, actual: 90, payment: "lunas" } }),
    ];
    const s = summarizeBudget(items, { warnAt: 0.8 });
    expect(s.used).toBe(150);
    expect(s.remaining).toBe(50);
    expect(s.level).toBe("ok");
    expect(itemBudgetRatio(items[1])).toBeCloseTo(0.9);
  });
});

describe("seed data", () => {
  const seed = createSeed();
  it("matches the spreadsheet expense totals (CNY 683.54 jt + Ramadan 75.54 jt)", () => {
    const total = seed.items.reduce((s, i) => s + i.budget.amount, 0);
    expect(total).toBe(683_540_000 + 75_540_000);
  });
  it("has pillar stage weights that add up to 100", () => {
    seed.events[0].pillars.forEach((p) => expect(p.stages.reduce((s, st) => s + st.weight, 0)).toBe(100));
  });
  it("has 11 users across 6 roles", () => {
    expect(seed.users).toHaveLength(11);
    expect(new Set(seed.users.map((u) => u.role)).size).toBe(6);
  });
});
