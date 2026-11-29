"use client";

import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, CalendarDays, FileText, MapPin } from "lucide-react";
import { Chip, ProgressBar } from "@/components/ui/primitives";
import { daysBetween, parseDate } from "@/lib/calc";
import { PHASE_LABEL } from "@/lib/events";
import { longDate, pct, rupiahShort, shortDate } from "@/lib/format";
import type { ReportModel } from "@/lib/report";
import type { EventPhase, EventRecord } from "@/lib/types";

const PHASE_STYLE: Record<EventPhase, { band: string; chip: "info" | "ok" | "neutral" }> = {
  persiapan: { band: "from-[#4b78ff] to-[#7b5cf0]", chip: "info" },
  berlangsung: { band: "from-[#1f9d63] to-[#22b573]", chip: "ok" },
  selesai: { band: "from-[#6b7896] to-[#9aa5bd]", chip: "neutral" },
};

function timing(ev: EventRecord, phase: EventPhase, today: Date): string {
  const start = parseDate(ev.info.startDate);
  const end = parseDate(ev.info.endDate);
  if (phase === "persiapan") return `H-${daysBetween(today, start)}`;
  if (phase === "berlangsung") return `Hari ke-${daysBetween(start, today) + 1} dari ${daysBetween(start, end) + 1}`;
  return `Selesai ${longDate(ev.info.endDate)}`;
}

interface Props {
  ev: EventRecord;
  phase: EventPhase;
  report: ReportModel;
  today: Date;
  isActive: boolean;
  onOpen: () => void;
}

export function EventCard({ ev, phase, report, today, isActive, onOpen }: Props) {
  const style = PHASE_STYLE[phase];
  const gap = Math.round((report.readiness - report.target) * 100);
  return (
    <article className={clsx("flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border bg-surface shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]", isActive ? "border-brand ring-2 ring-brand/15" : "border-line", ev.archived && "opacity-70")}>
      <div className={clsx("relative bg-gradient-to-br px-5 pb-4 pt-4 text-white", style.band)}>
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">{ev.info.theme || "Event"}</p>
          <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">{ev.archived ? "Arsip" : PHASE_LABEL[phase]}</span>
        </div>
        <h2 className="mt-1 text-xl font-extrabold leading-tight tracking-tight">{ev.info.name}</h2>
        <p className="mt-2 text-2xl font-extrabold leading-none num">{timing(ev, phase, today)}</p>
      </div>

      <div className="grid flex-1 gap-4 p-5">
        <div className="grid gap-1.5 text-xs text-ink-2">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5 shrink-0 text-muted" />{shortDate(ev.info.startDate)} – {shortDate(ev.info.endDate)}</span>
          {ev.info.location ? <span className="flex min-w-0 items-center gap-1.5"><MapPin className="size-3.5 shrink-0 text-muted" /><span className="truncate">{ev.info.location}</span></span> : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-muted">Kesiapan</span>
            <span className="text-sm font-extrabold num">{pct(report.readiness)} {phase === "persiapan" && report.counts.total > 0 ? <span className={clsx("text-[11px] font-semibold", gap >= 0 ? "text-ok" : "text-bad")}>({gap >= 0 ? "+" : ""}{gap} vs target)</span> : null}</span>
          </div>
          <ProgressBar value={report.readiness} target={phase === "persiapan" ? report.target : undefined} className="mt-1.5" label={`Kesiapan ${ev.info.name}`} />
        </div>

        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-sunken px-2 py-2"><dt className="text-[10px] font-semibold text-muted">Item selesai</dt><dd className="text-sm font-extrabold num">{report.counts.done}/{report.counts.total}</dd></div>
          <div className="rounded-xl bg-sunken px-2 py-2"><dt className="text-[10px] font-semibold text-muted">Terlambat</dt><dd className={clsx("text-sm font-extrabold num", report.counts.late ? "text-bad" : "")}>{report.counts.late}</dd></div>
          <div className="rounded-xl bg-sunken px-2 py-2"><dt className="text-[10px] font-semibold text-muted">Anggaran</dt><dd className={clsx("text-sm font-extrabold num", report.budget.level === "over" ? "text-bad" : report.budget.level === "warn" ? "text-warn" : "")}>{rupiahShort(report.budget.amount).replace("Rp", "")}</dd></div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-2">
          <button type="button" onClick={onOpen} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-xs font-bold text-white hover:bg-brand-600">
            {isActive ? "Lanjutkan" : "Buka event"} <ArrowRight className="size-3.5" />
          </button>
          <Link href={`/report?event=${ev.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-semibold text-ink-2 hover:bg-sunken">
            <FileText className="size-3.5" /> Laporan
          </Link>
          {isActive ? <Chip tone="info" className="basis-full justify-center">Sedang dibuka</Chip> : null}
        </div>
      </div>
    </article>
  );
}
