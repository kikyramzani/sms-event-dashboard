"use client";

import Link from "next/link";
import clsx from "clsx";
import { Card, CardHeader, TONE } from "@/components/ui/primitives";
import { rupiahShort, pct } from "@/lib/format";
import type { BudgetSummary } from "@/lib/calc";
import type { Pillar } from "@/lib/types";

export interface BudgetRow {
  pillar: Pillar;
  summary: BudgetSummary;
}

/** Vertical bars per pillar: light = anggaran, solid = terpakai (colored by warning level). */
export function BudgetChartCard({ rows }: { rows: BudgetRow[] }) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.summary.amount, r.summary.used)));
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  return (
    <Card className="p-5">
      <CardHeader title="Anggaran per Pilar" subtitle="Anggaran vs terpakai" action={<Link href="/budget" className="text-xs font-semibold text-brand hover:underline">Detail anggaran</Link>} />
      <div className="mt-5 flex gap-2">
        <div className="flex h-48 flex-col justify-between pb-6 text-right text-[10px] text-muted num" aria-hidden="true">
          {ticks.map((t) => <span key={t}>{rupiahShort(max * t).replace("Rp", "")}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[168px] flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => <span key={t} className="border-t border-dashed border-line" />)}
          </div>
          <ul className="relative flex h-48 items-end justify-around gap-2">
            {rows.map(({ pillar, summary }) => {
              const hAmount = (summary.amount / max) * 168;
              const hUsed = (summary.used / max) * 168;
              const usedTone = summary.level === "over" ? "bg-bad" : summary.level === "warn" ? "bg-gold" : TONE[pillar.color].bar;
              return (
                <li key={pillar.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                  <div className="group relative flex items-end gap-1" title={`${pillar.name}: terpakai ${rupiahShort(summary.used)} dari ${rupiahShort(summary.amount)} (${pct(summary.ratio)})`}>
                    <span className={clsx("w-3 rounded-t-md opacity-25 sm:w-4", TONE[pillar.color].bar)} style={{ height: Math.max(2, hAmount) }} />
                    <span className={clsx("w-3 rounded-t-md sm:w-4", usedTone)} style={{ height: Math.max(2, hUsed) }} />
                  </div>
                  <span className="w-full truncate text-center text-[11px] font-semibold text-ink-2">{pillar.name.split(" ")[0]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand opacity-25" />Anggaran</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand" />Terpakai</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-gold" />≥ batas peringatan</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-bad" />Melebihi</span>
      </div>
    </Card>
  );
}
