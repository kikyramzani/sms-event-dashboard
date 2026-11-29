"use client";

import clsx from "clsx";
import { CalendarClock, CheckCircle2, Gauge, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/primitives";
import { InfoTip } from "@/components/ui/InfoTip";
import { pct, rupiahShort, longDate } from "@/lib/format";
import type { BudgetSummary } from "@/lib/calc";

interface KpiProps {
  icon: ReactNode;
  iconClass: string;
  label: string;
  value: ReactNode;
  foot: ReactNode;
  info?: ReactNode;
  infoTitle?: string;
}

function Kpi({ icon, iconClass, label, value, foot, info, infoTitle }: KpiProps) {
  return (
    <Card className="relative flex flex-col items-start gap-3 p-3.5 sm:flex-row sm:gap-3.5 sm:p-5">
      <span className={clsx("grid size-9 shrink-0 place-items-center rounded-full text-white sm:size-11 [&>svg]:size-[18px] sm:[&>svg]:size-[22px]", iconClass)}>{icon}</span>
      {info ? <span className="absolute right-2 top-2 sm:hidden"><InfoTip title={infoTitle ?? label}>{info}</InfoTip></span> : null}
      <div className="w-full min-w-0 flex-1">
        <div className="flex items-start justify-between gap-1">
          <p className="pt-0.5 text-xs font-semibold leading-snug text-muted">{label}</p>
          {info ? <span className="hidden sm:inline-flex"><InfoTip title={infoTitle ?? label}>{info}</InfoTip></span> : null}
        </div>
        <div className="mt-0.5 text-[22px] font-extrabold leading-tight tracking-tight num sm:text-[26px]">{value}</div>
        <div className="mt-1 text-xs text-muted">{foot}</div>
      </div>
    </Card>
  );
}

interface KpiRowProps {
  readiness: number;
  target: number;
  daysToGo: number;
  startDate: string;
  budget: BudgetSummary;
  done: number;
  total: number;
  late: number;
  blocked: number;
}

export function KpiRow({ readiness, target, daysToGo, startDate, budget, done, total, late, blocked }: KpiRowProps) {
  const gap = Math.round((readiness - target) * 100);
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
      <Kpi
        icon={<Gauge className="size-[22px]" />}
        iconClass="bg-brand shadow-[0_8px_18px_-8px_rgb(47_91_234/0.8)]"
        label="Kesiapan Keseluruhan"
        value={pct(readiness)}
        foot={
          <span className={clsx("font-semibold", gap >= 0 ? "text-ok" : "text-bad")}>
            {gap >= 0 ? "▲" : "▼"} {Math.abs(gap)} poin <span className="font-normal text-muted">vs target {pct(target)}</span>
          </span>
        }
        infoTitle="Cara hitung kesiapan"
        info={
          <>
            Progres item = jumlah bobot tahapan yang tanggal aktualnya terisi. Progres pilar = rata-rata item aktif.
            Kesiapan = bobot pilar × progres pilar. Target hari ini ({pct(target)}) diambil dari kurva target di Pengaturan
            untuk H-{Math.max(0, daysToGo)}.
          </>
        }
      />
      <Kpi
        icon={<Wallet className="size-[22px]" />}
        iconClass="bg-green shadow-[0_8px_18px_-8px_rgb(34_181_115/0.8)]"
        label="Anggaran Terpakai"
        value={rupiahShort(budget.used)}
        foot={<>dari {rupiahShort(budget.amount)} · sisa <b className="text-ink-2">{rupiahShort(budget.remaining)}</b></>}
        infoTitle="Cara hitung anggaran"
        info={<>Terpakai per item = nilai terbesar antara Terikat (PO/kontrak) dan Realisasi. Kuning saat ≥80%, merah saat melebihi anggaran.</>}
      />
      <Kpi
        icon={<CheckCircle2 className="size-[22px]" />}
        iconClass="bg-orange shadow-[0_8px_18px_-8px_rgb(240_140_36/0.8)]"
        label="Item Selesai"
        value={<>{done}<span className="text-base font-bold text-muted"> / {total}</span></>}
        foot={
          <span className="flex flex-wrap gap-x-2">
            <span className={late ? "font-semibold text-bad" : ""}>{late} terlambat</span>·
            <span className={blocked ? "font-semibold text-bad" : ""}>{blocked} blocked</span>
          </span>
        }
      />
      <Kpi
        icon={<CalendarClock className="size-[22px]" />}
        iconClass="bg-violet shadow-[0_8px_18px_-8px_rgb(123_92_240/0.8)]"
        label="Hitung Mundur"
        value={daysToGo > 0 ? `H-${daysToGo}` : daysToGo === 0 ? "Hari-H" : `H+${Math.abs(daysToGo)}`}
        foot={<>Mulai {longDate(startDate)}</>}
      />
    </div>
  );
}
