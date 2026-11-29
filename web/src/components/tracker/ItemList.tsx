"use client";

import clsx from "clsx";
import { ChevronRight, Eye, EyeOff } from "lucide-react";
import { Avatar, PillarIcon, ProgressBar, TONE } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { pct, rupiahShort, shortDate, relativeDays } from "@/lib/format";
import type { ItemView } from "@/lib/derive";
import type { ColumnPrefs } from "@/lib/types";
import { StageDots } from "./StageDots";

interface ListProps {
  views: ItemView[];
  today: Date;
  columns: ColumnPrefs;
  soonDays: number;
  onOpen: (id: string) => void;
  onToggleHide?: (id: string, archived: boolean) => void;
}

function NextStep({ v }: { v: ItemView }) {
  if (v.status === "done") return <span className="text-ok">Semua tahap selesai</span>;
  if (v.overdue.length) {
    const o = v.overdue[0];
    return <span className="font-semibold text-bad">{o.stageName} · terlambat {Math.abs(o.days)} hari</span>;
  }
  if (v.dueSoon) return <span className="font-semibold text-warn">{v.dueSoon.stageName} · {relativeDays(v.dueSoon.days)}</span>;
  return <span>{v.current ? `Berikutnya: ${v.current.name}` : "–"}</span>;
}

function BudgetCell({ v }: { v: ItemView }) {
  const used = Math.max(v.item.budget.committed, v.item.budget.actual);
  return (
    <div className="text-right">
      <p className="text-[13px] font-semibold num">{rupiahShort(v.item.budget.amount)}</p>
      {used > 0 ? (
        <p className={clsx("text-[11px] font-semibold num", v.budgetLevel === "over" ? "text-bad" : v.budgetLevel === "warn" ? "text-warn" : "text-muted")}>
          terpakai {pct(v.budgetRatio)}
        </p>
      ) : <p className="text-[11px] text-muted">belum terpakai</p>}
    </div>
  );
}

export function ItemTable({ views, today, columns, soonDays, onOpen, onToggleHide }: ListProps) {
  return (
    <div className="scroll-x hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)] md:block">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
            <th className="px-4 py-3">Item</th>
            {columns.pic ? <th className="px-3 py-3">PIC</th> : null}
            {columns.stages ? <th className="px-3 py-3">Tahapan</th> : null}
            {columns.dDay ? <th className="px-3 py-3">D-Day</th> : null}
            <th className="px-3 py-3">Progres</th>
            {columns.budget ? <th className="px-3 py-3 text-right">Anggaran</th> : null}
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3"><span className="sr-only">Aksi</span></th>
          </tr>
        </thead>
        <tbody>
          {views.map((v) => (
            <tr key={v.item.id} className={clsx("group border-b border-line/70 last:border-0 hover:bg-sunken/70", v.item.archived && "opacity-60")}>
              <td className="px-4 py-3">
                <button type="button" onClick={() => onOpen(v.item.id)} className="flex items-center gap-3 text-left">
                  {v.pillar ? <PillarIcon icon={v.pillar.icon} color={v.pillar.color} size="sm" /> : null}
                  <span className="min-w-0">
                    <span className="block max-w-[260px] truncate font-semibold text-ink group-hover:text-brand">{v.item.name}</span>
                    <span className="block text-[11px] text-muted">
                      {v.pillar?.name}{columns.subProgram ? ` · ${v.item.subProgram}` : ""} · <NextStep v={v} />
                    </span>
                  </span>
                </button>
              </td>
              {columns.pic ? (
                <td className="px-3 py-3">
                  <span className="flex items-center gap-2"><Avatar name={v.pic?.name} size={26} /><span className="max-w-[110px] truncate text-[13px] text-ink-2">{v.pic?.name.split(" ")[0] ?? "–"}</span></span>
                </td>
              ) : null}
              {columns.stages ? <td className="px-3 py-3"><StageDots item={v.item} pillar={v.pillar} today={today} soonDays={soonDays} /></td> : null}
              {columns.dDay ? <td className="whitespace-nowrap px-3 py-3 text-[13px] text-ink-2 num">{shortDate(v.item.dDay)}</td> : null}
              <td className="w-36 px-3 py-3">
                <div className="flex items-center gap-2">
                  <ProgressBar value={v.progress} tone={v.pillar ? TONE[v.pillar.color].bar : "bg-brand"} className="flex-1" label="Progres item" />
                  <span className="w-9 text-right text-xs font-bold num">{pct(v.progress)}</span>
                </div>
              </td>
              {columns.budget ? <td className="px-3 py-3"><BudgetCell v={v} /></td> : null}
              <td className="px-3 py-3"><StatusBadge status={v.status} late={v.overdue.length > 0} /></td>
              <td className="px-3 py-3">
                <span className="flex justify-end gap-1">
                  {onToggleHide ? (
                    <button type="button" onClick={() => onToggleHide(v.item.id, !v.item.archived)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"
                      aria-label={v.item.archived ? `Tampilkan ${v.item.name}` : `Sembunyikan ${v.item.name}`} title={v.item.archived ? "Tampilkan lagi" : "Sembunyikan (tidak dihitung)"}>
                      {v.item.archived ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </button>
                  ) : null}
                  <button type="button" onClick={() => onOpen(v.item.id)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-brand" aria-label={`Buka ${v.item.name}`}>
                    <ChevronRight className="size-4" />
                  </button>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ItemCards({ views, today, columns, soonDays, onOpen }: ListProps) {
  return (
    <ul className="grid gap-3 md:hidden">
      {views.map((v) => (
        <li key={v.item.id}>
          <button type="button" onClick={() => onOpen(v.item.id)}
            className={clsx("grid w-full gap-2.5 rounded-[var(--radius-card)] border border-line bg-surface p-4 text-left shadow-[var(--shadow-card)] active:scale-[0.99]", v.item.archived && "opacity-60")}>
            <span className="flex items-start gap-3">
              {v.pillar ? <PillarIcon icon={v.pillar.icon} color={v.pillar.color} size="sm" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">{v.item.name}</span>
                <span className="block text-[11px] text-muted">
                  {v.pillar?.name}{columns.subProgram ? ` · ${v.item.subProgram}` : ""}{v.pic ? ` · ${v.pic.name.split(" ")[0]}` : ""}{columns.dDay && v.item.dDay ? ` · D-Day ${shortDate(v.item.dDay)}` : ""}
                </span>
              </span>
            </span>
            <StatusBadge status={v.status} late={v.overdue.length > 0} />
            <span className="flex items-center justify-between gap-3">
              <StageDots item={v.item} pillar={v.pillar} today={today} soonDays={soonDays} />
              <span className="text-sm font-bold num">{pct(v.progress)}</span>
            </span>
            <span className="flex items-center justify-between gap-3 text-xs">
              <span className="min-w-0 truncate text-muted"><NextStep v={v} /></span>
              {columns.budget ? <span className={clsx("shrink-0 font-semibold num", v.budgetLevel === "over" ? "text-bad" : "text-ink-2")}>{rupiahShort(v.item.budget.amount)}</span> : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
