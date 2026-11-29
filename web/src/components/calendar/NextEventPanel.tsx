"use client";

import { ArrowRight, CalendarClock, Radio } from "lucide-react";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { longDate, pct } from "@/lib/format";
import type { ReportModel } from "@/lib/report";
import type { ScheduleEntry } from "@/lib/schedule";
import type { ColorKey, EventRecord } from "@/lib/types";
import { AgendaList } from "./AgendaList";

interface Props {
  next?: { ev: EventRecord; report: ReportModel; days: number; upcoming: ScheduleEntry[]; overdue: number };
  running: { ev: EventRecord; dayOf: number; totalDays: number }[];
  colorOf: (eventId: string) => ColorKey;
  onOpenEvent: (eventId: string) => void;
  onOpenEntry: (e: ScheduleEntry) => void;
}

/** "What's next": the nearest upcoming event with its next preparation steps, plus anything running now. */
export function NextEventPanel({ next, running, colorOf, onOpenEvent, onOpenEntry }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr] sm:gap-5">
      <Card className="overflow-hidden">
        {next ? (
          <div className="grid gap-0 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="bg-gradient-to-br from-[#4b78ff] to-[#1c3bb8] p-5 text-white">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/75"><CalendarClock className="size-3.5" /> Event berikutnya</p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">{next.ev.info.name}</h2>
              <p className="mt-1 text-sm text-white/80">{longDate(next.ev.info.startDate)} – {longDate(next.ev.info.endDate)}</p>
              <p className="mt-4 text-4xl font-extrabold leading-none num">H-{next.days}</p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-white/80"><span>Kesiapan</span><b className="text-white">{pct(next.report.readiness)} <span className="font-normal text-white/70">/ target {pct(next.report.target)}</span></b></div>
                <ProgressBar value={next.report.readiness} target={next.report.target} tone="bg-gold" className="mt-1.5 bg-white/20 ring-white/10" label="Kesiapan event berikutnya" />
              </div>
              <button type="button" onClick={() => onOpenEvent(next.ev.id)} className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-brand hover:bg-white/90">
                Buka persiapan <ArrowRight className="size-3.5" />
              </button>
            </div>
            <div className="min-w-0 p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold">Persiapan terdekat</h3>
                {next.overdue ? <span className="rounded-full bg-bad-soft px-2 py-0.5 text-[11px] font-bold text-bad">{next.overdue} terlambat</span> : null}
              </div>
              <div className="mt-3">
                <AgendaList entries={next.upcoming} colorOf={colorOf} onOpen={onOpenEntry} showDate empty="Belum ada jadwal persiapan. Isi tanggal rencana di Tracker." />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-sm text-muted">Belum ada event yang akan datang. Buat event baru dari halaman Semua Event.</div>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold"><Radio className="size-4 text-ok" /> Sedang berlangsung</h3>
        {running.length === 0 ? (
          <p className="mt-3 rounded-xl bg-sunken px-3 py-4 text-center text-xs text-muted">Tidak ada event yang berjalan hari ini.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {running.map(({ ev, dayOf, totalDays }) => (
              <li key={ev.id}>
                <button type="button" onClick={() => onOpenEvent(ev.id)} className="grid w-full gap-1.5 rounded-xl border border-line px-3 py-2.5 text-left hover:bg-sunken">
                  <span className="flex items-baseline justify-between gap-2"><b className="truncate text-sm">{ev.info.name}</b><span className="shrink-0 text-[11px] font-semibold text-ok">Hari ke-{dayOf}/{totalDays}</span></span>
                  <ProgressBar value={dayOf / totalDays} tone="bg-ok" label={`Durasi ${ev.info.name}`} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Warna titik menandai event. Ketuk jadwal untuk membuka item atau aset design terkait.
        </p>
      </Card>
    </div>
  );
}
