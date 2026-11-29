import type { Item, ItemStatus, Pillar, Settings, TargetPoint } from "./types";

const DAY_MS = 86_400_000;

/** Parse an ISO date (yyyy-mm-dd) as local midnight. */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

function totalWeight(pillar: Pillar): number {
  return pillar.stages.reduce((sum, s) => sum + Math.max(0, s.weight), 0);
}

/** Item progress 0..1 = weight of stages with an actual date / total stage weight. */
export function itemProgress(item: Item, pillar: Pillar | undefined): number {
  if (!pillar) return 0;
  const total = totalWeight(pillar);
  if (total === 0) return 0;
  const done = pillar.stages.reduce(
    (sum, s) => (item.stages[s.id]?.actualDate ? sum + Math.max(0, s.weight) : sum),
    0,
  );
  return done / total;
}

export function isItemComplete(item: Item, pillar: Pillar | undefined): boolean {
  if (!pillar || pillar.stages.length === 0) return false;
  return pillar.stages.every((s) => Boolean(item.stages[s.id]?.actualDate));
}

export function deriveStatus(item: Item, pillar: Pillar | undefined): ItemStatus {
  if (isItemComplete(item, pillar)) return "done";
  if (item.manualStatus === "blocked") return "blocked";
  if (item.manualStatus === "waiting") return "waiting";
  const anyActual = Object.values(item.stages).some((s) => Boolean(s.actualDate));
  return anyActual ? "in_progress" : "not_started";
}

export interface StageAlert {
  stageId: string;
  stageName: string;
  planDate: string;
  days: number; // negative = overdue by N days, positive = due in N days
}

/** Stages whose plan date has passed without an actual date. */
export function overdueStages(item: Item, pillar: Pillar | undefined, today: Date): StageAlert[] {
  if (!pillar) return [];
  return pillar.stages.flatMap((s) => {
    const p = item.stages[s.id];
    if (!p?.planDate || p.actualDate) return [];
    const days = daysBetween(today, parseDate(p.planDate));
    return days < 0 ? [{ stageId: s.id, stageName: s.name, planDate: p.planDate, days }] : [];
  });
}

/** The next unfinished stage with a plan date within `withinDays` (not overdue). */
export function dueSoonStage(
  item: Item,
  pillar: Pillar | undefined,
  today: Date,
  withinDays: number,
): StageAlert | undefined {
  if (!pillar) return undefined;
  for (const s of pillar.stages) {
    const p = item.stages[s.id];
    if (!p?.planDate || p.actualDate) continue;
    const days = daysBetween(today, parseDate(p.planDate));
    if (days >= 0 && days <= withinDays) {
      return { stageId: s.id, stageName: s.name, planDate: p.planDate, days };
    }
  }
  return undefined;
}

/** First stage without an actual date, i.e. what the item is working on now. */
export function currentStage(item: Item, pillar: Pillar | undefined) {
  return pillar?.stages.find((s) => !item.stages[s.id]?.actualDate);
}

export function activeItems(items: Item[]): Item[] {
  return items.filter((i) => !i.archived);
}

/** Pillar progress = average progress of its active items. */
export function pillarProgress(pillar: Pillar, items: Item[]): number {
  const own = activeItems(items).filter((i) => i.pillarId === pillar.id);
  if (own.length === 0) return 0;
  return own.reduce((sum, i) => sum + itemProgress(i, pillar), 0) / own.length;
}

/** Overall readiness = pillar weights × pillar progress, normalised over pillars that have items. */
export function overallProgress(pillars: Pillar[], items: Item[]): number {
  const active = activeItems(items);
  const used = pillars.filter((p) => !p.archived && active.some((i) => i.pillarId === p.id));
  const weightSum = used.reduce((sum, p) => sum + Math.max(0, p.weight), 0);
  if (weightSum === 0) return 0;
  return used.reduce((sum, p) => sum + Math.max(0, p.weight) * pillarProgress(p, items), 0) / weightSum;
}

/**
 * Target readiness (0..1) for a given number of days before the event start.
 * Points are interpolated linearly; outside the range the nearest point applies.
 */
export function targetAt(curve: TargetPoint[], daysBefore: number): number {
  if (curve.length === 0) return 0;
  const pts = [...curve].sort((a, b) => b.daysBefore - a.daysBefore);
  if (daysBefore >= pts[0].daysBefore) return pts[0].percent / 100;
  const last = pts[pts.length - 1];
  if (daysBefore <= last.daysBefore) return last.percent / 100;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (daysBefore <= a.daysBefore && daysBefore >= b.daysBefore) {
      const span = a.daysBefore - b.daysBefore;
      const t = span === 0 ? 1 : (a.daysBefore - daysBefore) / span;
      return (a.percent + (b.percent - a.percent) * t) / 100;
    }
  }
  return last.percent / 100;
}

export type BudgetLevel = "ok" | "warn" | "over" | "none";

export interface BudgetSummary {
  amount: number;
  committed: number;
  actual: number;
  used: number; // max(committed, actual) per item, summed
  remaining: number;
  ratio: number;
  level: BudgetLevel;
}

export function budgetLevel(ratio: number, amount: number, warnAt: number): BudgetLevel {
  if (amount <= 0) return "none";
  if (ratio > 1) return "over";
  if (ratio >= warnAt) return "warn";
  return "ok";
}

export function summarizeBudget(items: Item[], settings: Pick<Settings, "warnAt">): BudgetSummary {
  const active = activeItems(items);
  const amount = active.reduce((s, i) => s + i.budget.amount, 0);
  const committed = active.reduce((s, i) => s + i.budget.committed, 0);
  const actual = active.reduce((s, i) => s + i.budget.actual, 0);
  const used = active.reduce((s, i) => s + Math.max(i.budget.committed, i.budget.actual), 0);
  const ratio = amount > 0 ? used / amount : 0;
  return {
    amount,
    committed,
    actual,
    used,
    remaining: amount - used,
    ratio,
    level: budgetLevel(ratio, amount, settings.warnAt),
  };
}

export function itemBudgetRatio(item: Item): number {
  const used = Math.max(item.budget.committed, item.budget.actual);
  return item.budget.amount > 0 ? used / item.budget.amount : 0;
}
