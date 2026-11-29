"use client";

import clsx from "clsx";
import { EyeOff, Search, UserRound, Clock } from "lucide-react";
import { STATUS_META, STATUS_ORDER } from "@/components/ui/StatusBadge";
import type { ItemStatus, Pillar } from "@/lib/types";

export interface FilterState {
  pillar: string; // "all" or pillar id
  status: ItemStatus | "all";
  q: string;
  late: boolean;
  mine: boolean;
  archived: boolean;
}

interface Props {
  value: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  pillars: Pillar[];
  pillarCounts: Record<string, number>;
  total: number;
  archivedCount: number;
}

const pill = "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold transition";

export function TrackerFilters({ value, onChange, pillars, pillarCounts, total, archivedCount }: Props) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <div className="scroll-x no-scrollbar -mx-4 min-w-0 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2" role="tablist" aria-label="Filter pilar">
          {[{ id: "all", name: "Semua" }, ...pillars].map((p) => {
            const active = value.pillar === p.id;
            const count = p.id === "all" ? total : pillarCounts[p.id] ?? 0;
            return (
              <button key={p.id} type="button" role="tab" aria-selected={active} onClick={() => onChange({ pillar: p.id })}
                className={clsx(pill, active ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-2 hover:border-line-2")}>
                {p.name}
                <span className={clsx("rounded-md px-1.5 text-[11px] num", active ? "bg-white/15" : "bg-sunken text-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
        <div className="scroll-x no-scrollbar -mx-4 min-w-0 flex-1 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-muted">Status</span>
            {(["all", ...STATUS_ORDER] as const).map((s) => {
              const active = value.status === s;
              return (
                <button key={s} type="button" onClick={() => onChange({ status: s })} aria-pressed={active}
                  className={clsx("h-8 shrink-0 rounded-lg px-2.5 text-xs font-semibold transition", active ? "bg-brand-soft text-brand ring-1 ring-brand/30" : "text-ink-2 hover:bg-surface")}>
                  {s === "all" ? "Semua status" : STATUS_META[s].label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button type="button" onClick={() => onChange({ late: !value.late })} aria-pressed={value.late}
            className={clsx(pill, "h-8 text-xs", value.late ? "border-bad/30 bg-bad-soft text-bad" : "border-line bg-surface text-ink-2")}>
            <Clock className="size-3.5" /> Terlambat
          </button>
          <button type="button" onClick={() => onChange({ mine: !value.mine })} aria-pressed={value.mine}
            className={clsx(pill, "h-8 text-xs", value.mine ? "border-brand/30 bg-brand-soft text-brand" : "border-line bg-surface text-ink-2")}>
            <UserRound className="size-3.5" /> Milik saya
          </button>
          <button type="button" onClick={() => onChange({ archived: !value.archived })} aria-pressed={value.archived}
            className={clsx(pill, "h-8 text-xs", value.archived ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-2")}>
            <EyeOff className="size-3.5" /> Tersembunyi ({archivedCount})
          </button>
          <label className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <span className="sr-only">Cari</span>
            <input value={value.q} onChange={(e) => onChange({ q: e.target.value })} placeholder="Cari item, vendor, PIC, catatan…"
              className="h-9 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/12" />
          </label>
        </div>
      </div>
    </div>
  );
}
