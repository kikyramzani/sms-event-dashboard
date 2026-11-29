import {
  budgetLevel, currentStage, daysBetween, deriveStatus, dueSoonStage, itemBudgetRatio, itemProgress,
  overdueStages, parseDate, type BudgetLevel, type StageAlert,
} from "./calc";
import type { DesignAsset, EventScope, Item, ItemStatus, Pillar, RoleId, StageDef, User } from "./types";

export interface ItemView {
  item: Item;
  pillar?: Pillar;
  status: ItemStatus;
  progress: number;
  overdue: StageAlert[];
  dueSoon?: StageAlert;
  current?: StageDef;
  pic?: User;
  budgetRatio: number;
  budgetLevel: BudgetLevel;
}

export function buildItemViews(data: Pick<EventScope, "items" | "pillars" | "users" | "settings">, today: Date): ItemView[] {
  const pillarById = new Map(data.pillars.map((p) => [p.id, p]));
  const userById = new Map(data.users.map((u) => [u.id, u]));
  return data.items.map((item) => {
    const pillar = pillarById.get(item.pillarId);
    const ratio = itemBudgetRatio(item);
    const status = deriveStatus(item, pillar);
    return {
      item,
      pillar,
      status,
      progress: itemProgress(item, pillar),
      overdue: status === "done" ? [] : overdueStages(item, pillar, today),
      dueSoon: status === "done" ? undefined : dueSoonStage(item, pillar, today, data.settings.dueSoonDays),
      current: currentStage(item, pillar),
      pic: item.picId ? userById.get(item.picId) : undefined,
      budgetRatio: ratio,
      budgetLevel: budgetLevel(ratio, item.budget.amount, data.settings.warnAt),
    };
  });
}

export type AttentionKind = "late" | "budget" | "blocked" | "waiting" | "revisi" | "approval" | "deadline";

export interface Attention {
  id: string;
  kind: AttentionKind;
  severity: "bad" | "warn";
  title: string;
  detail: string;
  targetId: string;
  target: "item" | "asset";
}

const KIND_ORDER: Record<AttentionKind, number> = {
  blocked: 0, late: 1, budget: 2, approval: 3, deadline: 4, waiting: 5, revisi: 6,
};

/** What needs action now, most urgent first. Approvals are shown only to the role that can give them. */
export function attentionList(views: ItemView[], assets: DesignAsset[], role: RoleId | undefined, today: Date): Attention[] {
  const out: Attention[] = [];
  for (const v of views) {
    if (v.item.archived || v.status === "done") continue;
    const name = v.item.name;
    if (v.status === "blocked") {
      out.push({ id: `b_${v.item.id}`, kind: "blocked", severity: "bad", title: name, detail: `Blocked · ${v.item.blockedReason ?? "tanpa alasan"}`, targetId: v.item.id, target: "item" });
    }
    if (v.overdue.length > 0) {
      const worst = v.overdue.reduce((a, b) => (a.days < b.days ? a : b));
      const more = v.overdue.length > 1 ? ` (+${v.overdue.length - 1} tahap)` : "";
      out.push({ id: `l_${v.item.id}`, kind: "late", severity: "bad", title: name, detail: `${worst.stageName} terlambat ${Math.abs(worst.days)} hari${more}`, targetId: v.item.id, target: "item" });
    }
    if (v.budgetLevel === "over") {
      out.push({ id: `$_${v.item.id}`, kind: "budget", severity: "bad", title: name, detail: `Terpakai ${Math.round(v.budgetRatio * 100)}% dari anggaran`, targetId: v.item.id, target: "item" });
    }
    if (v.status === "waiting" && (role === "section_head" || role === "head_ep")) {
      out.push({ id: `w_${v.item.id}`, kind: "waiting", severity: "warn", title: name, detail: "Menunggu approval Anda", targetId: v.item.id, target: "item" });
    }
  }
  for (const a of assets) {
    if (a.archived || a.stage === "final") continue;
    const approver = (a.stage === "spv" && role === "spv_design") || (a.stage === "head" && role === "head_ep");
    if (approver) {
      out.push({ id: `ap_${a.id}`, kind: "approval", severity: "warn", title: a.name, detail: `Design v${a.versions.length} menunggu persetujuan Anda`, targetId: a.id, target: "asset" });
    }
    if (a.deadline) {
      const d = daysBetween(today, parseDate(a.deadline));
      if (d < 0) {
        out.push({ id: `dl_${a.id}`, kind: "deadline", severity: "bad", title: a.name, detail: `Tenggat design lewat ${Math.abs(d)} hari`, targetId: a.id, target: "asset" });
      }
    }
    if (a.revisions >= 3) {
      out.push({ id: `rv_${a.id}`, kind: "revisi", severity: "warn", title: a.name, detail: `Sudah revisi ke-${a.revisions}`, targetId: a.id, target: "asset" });
    }
  }
  return out.sort((x, y) => KIND_ORDER[x.kind] - KIND_ORDER[y.kind]);
}

export const FUNNEL: { label: string; stageIds: string[] }[] = [
  { label: "SPL Signed", stageIds: ["spl"] },
  { label: "Input SIPP / PO", stageIds: ["sipp"] },
  { label: "Negosiasi selesai", stageIds: ["nego"] },
  { label: "PO / SPK Issued", stageIds: ["po"] },
  { label: "Contract Signed", stageIds: ["kontrak"] },
  { label: "Loading / Delivery", stageIds: ["loading", "delivery", "tayang", "tampil", "berjalan"] },
];

export interface FunnelRow {
  label: string;
  done: number;
  total: number;
}

/** Delivery Status: for each procurement step, items that finished it out of items that have it scheduled. */
export function deliveryFunnel(views: ItemView[]): FunnelRow[] {
  const active = views.filter((v) => !v.item.archived);
  return FUNNEL.map(({ label, stageIds }) => {
    let done = 0;
    let total = 0;
    for (const v of active) {
      const stageId = v.pillar?.stages.find((s) => stageIds.includes(s.id))?.id;
      if (!stageId) continue;
      const p = v.item.stages[stageId];
      if (!p?.planDate && !p?.actualDate) continue;
      total += 1;
      if (p.actualDate) done += 1;
    }
    return { label, done, total };
  });
}

export interface AgendaEntry {
  date: string;
  itemId: string;
  itemName: string;
  stageName: string;
  pillarColor?: Pillar["color"];
  picId?: string;
}

/** Plan dates without an actual date between `today` and `today + days`. */
export function agenda(views: ItemView[], today: Date, days: number): AgendaEntry[] {
  const out: AgendaEntry[] = [];
  for (const v of views) {
    if (v.item.archived || !v.pillar) continue;
    for (const s of v.pillar.stages) {
      const p = v.item.stages[s.id];
      if (!p?.planDate || p.actualDate) continue;
      const d = daysBetween(today, parseDate(p.planDate));
      if (d >= 0 && d < days) {
        out.push({ date: p.planDate, itemId: v.item.id, itemName: v.item.name, stageName: s.name, pillarColor: v.pillar.color, picId: v.item.picId });
      }
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

const LOADING_IDS = ["loading", "delivery", "gladi"];

export interface LoadingGroup {
  date: string;
  entries: { itemId: string; itemName: string; pillarName: string; actualDate?: string; stageName: string }[];
}

/** Loading-in / delivery schedule grouped by plan date. */
export function loadingSchedule(views: ItemView[]): LoadingGroup[] {
  const groups = new Map<string, LoadingGroup>();
  for (const v of views) {
    if (v.item.archived || !v.pillar) continue;
    const stage = v.pillar.stages.find((s) => LOADING_IDS.includes(s.id));
    const p = stage ? v.item.stages[stage.id] : undefined;
    if (!stage || !p?.planDate) continue;
    const g = groups.get(p.planDate) ?? { date: p.planDate, entries: [] };
    groups.set(p.planDate, {
      ...g,
      entries: [...g.entries, { itemId: v.item.id, itemName: v.item.name, pillarName: v.pillar.name, actualDate: p.actualDate, stageName: stage.name }],
    });
  }
  return [...groups.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function statusCounts(views: ItemView[]): Record<ItemStatus, number> & { late: number; total: number } {
  const active = views.filter((v) => !v.item.archived);
  const base = { not_started: 0, in_progress: 0, waiting: 0, done: 0, blocked: 0 };
  const counts = active.reduce((acc, v) => ({ ...acc, [v.status]: acc[v.status] + 1 }), base);
  return { ...counts, late: active.filter((v) => v.overdue.length > 0).length, total: active.length };
}
