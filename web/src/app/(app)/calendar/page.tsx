"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { Button, Card, CardHeader } from "@/components/ui/primitives";
import { NextEventPanel } from "@/components/calendar/NextEventPanel";
import { MonthView } from "@/components/calendar/MonthView";
import { WeekView } from "@/components/calendar/WeekView";
import { YearView } from "@/components/calendar/YearView";
import { AgendaList } from "@/components/calendar/AgendaList";
import { useToday } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { daysBetween, parseDate, toIso } from "@/lib/calc";
import { scopeFor } from "@/lib/events";
import { buildReport } from "@/lib/report";
import { longDate } from "@/lib/format";
import {
  addDays, collectSchedule, eventColor, eventsBetween, nextEvent, prepWindow, runningEvents, startOfWeek, type ScheduleEntry,
} from "@/lib/schedule";

type View = "minggu" | "bulan" | "tahun";
const MONTH = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export default function CalendarPage() {
  const router = useRouter();
  const today = useToday();
  const todayIso = toIso(today);
  const data = useStore(useShallow((s) => ({ events: s.events, items: s.items, assets: s.assets, users: s.users })));
  const setActiveEvent = useStore((s) => s.setActiveEvent);
  const [view, setView] = useState<View>("bulan");
  const [cursor, setCursor] = useState<Date>(today);
  const [selected, setSelected] = useState<string>(todayIso);
  const [showPrep, setShowPrep] = useState(true);

  const colorOf = (id: string) => eventColor(id, data.events);
  const live = data.events.filter((e) => !e.archived);

  const range = useMemo(() => {
    if (view === "minggu") {
      const s = startOfWeek(cursor);
      return { from: toIso(s), to: toIso(addDays(s, 6)), weekStart: s };
    }
    if (view === "bulan") {
      return { from: toIso(addDays(startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1)), 0)), to: toIso(addDays(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0), 7)), weekStart: startOfWeek(cursor) };
    }
    return { from: `${cursor.getFullYear()}-01-01`, to: `${cursor.getFullYear()}-12-31`, weekStart: startOfWeek(cursor) };
  }, [view, cursor]);

  const entries = useMemo(() => {
    const all = collectSchedule(data, range.from, range.to, today);
    return showPrep ? all : all.filter((e) => e.kind === "event");
  }, [data, range, today, showPrep]);

  const panel = useMemo(() => {
    const nx = nextEvent(data.events, today);
    const nextInfo = nx
      ? (() => {
          const scope = scopeFor(data, nx.id);
          const all = collectSchedule({ ...data, events: [nx] }, "0000-01-01", nx.info.endDate, today).filter((e) => e.kind !== "event" && !e.done);
          return scope
            ? {
                ev: nx,
                report: buildReport(scope, today),
                days: daysBetween(today, parseDate(nx.info.startDate)),
                upcoming: all.filter((e) => e.date >= todayIso).slice(0, 5),
                overdue: all.filter((e) => e.late).length,
              }
            : undefined;
        })()
      : undefined;
    const running = runningEvents(data.events, today).map((ev) => ({
      ev,
      dayOf: daysBetween(parseDate(ev.info.startDate), today) + 1,
      totalDays: daysBetween(parseDate(ev.info.startDate), parseDate(ev.info.endDate)) + 1,
    }));
    return { next: nextInfo, running };
  }, [data, today, todayIso]);

  const yearRows = useMemo(
    () =>
      eventsBetween(live, range.from, range.to)
        .sort((a, b) => a.info.startDate.localeCompare(b.info.startDate))
        .map((ev) => ({ ev, prep: showPrep ? prepWindow(ev, data) : undefined })),
    [live, range, data, showPrep],
  );

  const shift = (dir: -1 | 1) => {
    const c = cursor;
    const next = view === "minggu" ? addDays(c, dir * 7) : view === "bulan" ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : new Date(c.getFullYear() + dir, 0, 1);
    setCursor(next);
    if (view === "bulan") setSelected(toIso(next));
  };
  const goToday = () => { setCursor(today); setSelected(todayIso); };

  const title =
    view === "minggu"
      ? `${longDate(range.from)} – ${longDate(range.to)}`
      : view === "bulan" ? `${MONTH[cursor.getMonth()]} ${cursor.getFullYear()}` : String(cursor.getFullYear());

  const openEvent = (eventId: string) => { setActiveEvent(eventId); router.push("/overview"); };
  const openEntry = (e: ScheduleEntry) => {
    setActiveEvent(e.eventId);
    if (e.kind === "design" && e.targetId) router.push(`/design?asset=${e.targetId}`);
    else if (e.targetId) router.push(`/tracker?item=${e.targetId}`);
    else router.push("/overview");
  };

  const dayEntries = entries.filter((e) => e.date === selected);
  const dayEvents = live.filter((e) => e.info.startDate <= selected && e.info.endDate >= selected);

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Jadwal Event</h1>
        <p className="mt-1 text-sm text-muted">Semua event dan persiapannya dalam satu kalender: tahapan, loading, dan tenggat design.</p>
      </div>

      <NextEventPanel next={panel.next} running={panel.running} colorOf={colorOf} onOpenEvent={openEvent} onOpenEntry={openEntry} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Tampilan kalender">
          {(["minggu", "bulan", "tahun"] as View[]).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={clsx("h-8 rounded-lg px-3 text-xs font-semibold capitalize", view === v ? "bg-ink text-white" : "text-ink-2 hover:bg-sunken")}>
              {v === "minggu" ? "Mingguan" : v === "bulan" ? "Bulanan" : "Tahunan"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => shift(-1)} className="grid size-9 place-items-center rounded-xl border border-line bg-surface hover:bg-sunken" aria-label="Sebelumnya"><ChevronLeft className="size-4" /></button>
          <button type="button" onClick={() => shift(1)} className="grid size-9 place-items-center rounded-xl border border-line bg-surface hover:bg-sunken" aria-label="Berikutnya"><ChevronRight className="size-4" /></button>
          <Button size="sm" onClick={goToday} className="h-9">Hari ini</Button>
        </div>
        <h2 className="min-w-0 text-base font-extrabold tracking-tight sm:text-lg">{title}</h2>
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-2">
          <input type="checkbox" checked={showPrep} onChange={(e) => setShowPrep(e.target.checked)} className="size-4 accent-[var(--color-brand)]" />
          Tampilkan persiapan
        </label>
      </div>

      {view === "bulan" ? (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[1fr_360px]">
          <MonthView year={cursor.getFullYear()} month={cursor.getMonth()} todayIso={todayIso} selected={selected} onSelect={setSelected}
            events={eventsBetween(live, range.from, range.to)} entries={entries} colorOf={colorOf} />
          <Card className="p-5">
            <CardHeader title={longDate(selected)} subtitle={dayEvents.length ? dayEvents.map((e) => e.info.name).join(", ") : "Tidak ada event berjalan"} />
            <div className="mt-3">
              <AgendaList entries={dayEntries} colorOf={colorOf} onOpen={openEntry} empty="Tidak ada jadwal di tanggal ini." />
            </div>
          </Card>
        </div>
      ) : null}

      {view === "minggu" ? (
        <WeekView weekStart={range.weekStart} todayIso={todayIso} events={live} entries={entries} colorOf={colorOf} onOpen={openEntry} />
      ) : null}

      {view === "tahun" ? (
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          <YearView year={cursor.getFullYear()} rows={yearRows} todayIso={todayIso} colorOf={colorOf} onOpenEvent={openEvent} />
          <Card className="p-5">
            <CardHeader title={`Semua jadwal ${cursor.getFullYear()}`} subtitle={`${entries.filter((e) => !e.done).length} belum selesai · ${entries.filter((e) => e.late).length} terlambat`} />
            <div className="mt-3 max-h-[520px] overflow-y-auto pr-1">
              <AgendaList entries={entries.filter((e) => !e.done || e.kind === "event")} colorOf={colorOf} onOpen={openEntry} showDate empty="Tidak ada jadwal di tahun ini." />
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
