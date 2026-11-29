import { daysBetween, overallProgress, parseDate, pillarProgress, summarizeBudget, targetAt } from "./calc";
import { attentionList, buildItemViews, statusCounts } from "./derive";
import { longDate, pct, rupiahShort } from "./format";
import type { EventScope } from "./types";

export interface ReportModel {
  daysToGo: number;
  readiness: number;
  target: number;
  counts: ReturnType<typeof statusCounts>;
  budget: ReturnType<typeof summarizeBudget>;
  pillars: { name: string; progress: number; amount: number; used: number }[];
  decisions: { title: string; detail: string }[];
  designFinal: number;
  designTotal: number;
}

export function buildReport(data: EventScope, today: Date): ReportModel {
  const views = buildItemViews(data, today);
  const daysToGo = daysBetween(today, parseDate(data.event.startDate));
  const active = data.pillars.filter((p) => !p.archived);
  const assets = data.assets.filter((a) => !a.archived);
  return {
    daysToGo,
    readiness: overallProgress(data.pillars, data.items),
    target: targetAt(data.settings.targetCurve, daysToGo),
    counts: statusCounts(views),
    budget: summarizeBudget(data.items, data.settings),
    pillars: active.map((p) => {
      const s = summarizeBudget(data.items.filter((i) => i.pillarId === p.id), data.settings);
      return { name: p.name, progress: pillarProgress(p, data.items), amount: s.amount, used: s.used };
    }),
    // Decisions for management: blocked items and budget overruns (not routine lateness).
    decisions: attentionList(views, [], undefined, today)
      .filter((a) => a.kind === "blocked" || a.kind === "budget")
      .map((a) => ({ title: a.title, detail: a.detail })),
    designFinal: assets.filter((a) => a.stage === "final").length,
    designTotal: assets.length,
  };
}

/** Short plain-text summary for the WhatsApp group. */
export function whatsappText(data: Pick<EventScope, "event">, r: ReportModel, today: Date, link?: string): string {
  const gap = Math.round((r.readiness - r.target) * 100);
  const lines = [
    `*${data.event.name} · ${data.event.theme}*`,
    `Update ${longDate(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`)} · H-${Math.max(0, r.daysToGo)}`,
    "",
    `Kesiapan: ${pct(r.readiness)} (target ${pct(r.target)}, ${gap >= 0 ? "+" : ""}${gap} poin)`,
    `Item: ${r.counts.done}/${r.counts.total} selesai · ${r.counts.late} terlambat · ${r.counts.blocked} blocked`,
    `Design final: ${r.designFinal}/${r.designTotal}`,
    `Anggaran: terpakai ${rupiahShort(r.budget.used)} dari ${rupiahShort(r.budget.amount)} (${pct(r.budget.ratio)})`,
    ...r.pillars.map((p) => `• ${p.name}: ${pct(p.progress)}`),
  ];
  if (r.decisions.length) {
    lines.push("", "*Butuh keputusan:*", ...r.decisions.slice(0, 5).map((d) => `- ${d.title}: ${d.detail}`));
  }
  if (link) lines.push("", `Detail: ${link}`);
  return lines.join("\n");
}
