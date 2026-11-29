import clsx from "clsx";
import { daysBetween, parseDate } from "@/lib/calc";
import { shortDate } from "@/lib/format";
import type { Item, Pillar } from "@/lib/types";

type DotState = "done" | "late" | "soon" | "planned" | "empty";

function stateOf(item: Item, stageId: string, today: Date, soonDays: number): DotState {
  const p = item.stages[stageId];
  if (p?.actualDate) return "done";
  if (!p?.planDate) return "empty";
  const d = daysBetween(today, parseDate(p.planDate));
  if (d < 0) return "late";
  if (d <= soonDays) return "soon";
  return "planned";
}

const DOT: Record<DotState, string> = {
  done: "bg-ok border-ok",
  late: "bg-bad border-bad",
  soon: "bg-warn-soft border-warn",
  planned: "bg-surface border-line-2",
  empty: "bg-sunken border-line border-dashed",
};

/** Compact stage stepper: one dot per stage, color = done / late / due soon / planned. */
export function StageDots({ item, pillar, today, soonDays = 3 }: { item: Item; pillar?: Pillar; today: Date; soonDays?: number }) {
  if (!pillar) return null;
  return (
    <ol className="flex items-center" aria-label="Tahapan">
      {pillar.stages.map((s, i) => {
        const st = stateOf(item, s.id, today, soonDays);
        const p = item.stages[s.id];
        const tip = `${s.name}: rencana ${shortDate(p?.planDate)}${p?.actualDate ? ` · aktual ${shortDate(p.actualDate)}` : ""}`;
        return (
          <li key={s.id} className="relative flex items-center" title={tip}>
            {i > 0 ? <span className={clsx("h-0.5 w-2 sm:w-2.5", st === "done" ? "bg-ok" : "bg-line-2")} aria-hidden="true" /> : null}
            <span className={clsx("block size-3 rounded-full border-2", DOT[st])}>
              <span className="sr-only">{tip}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function StageLegend() {
  const rows: [DotState, string][] = [["done", "Selesai"], ["late", "Terlambat"], ["soon", "≤ 3 hari"], ["planned", "Terjadwal"], ["empty", "Belum dijadwalkan"]];
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
      {rows.map(([k, label]) => (
        <span key={k} className="inline-flex items-center gap-1.5"><span className={clsx("size-2.5 rounded-full border-2", DOT[k])} />{label}</span>
      ))}
    </span>
  );
}
