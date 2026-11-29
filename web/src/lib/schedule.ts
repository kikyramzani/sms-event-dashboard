import { daysBetween, parseDate, toIso } from "./calc";
import { eventPhase } from "./events";
import type { AppData, ColorKey, EventRecord } from "./types";

export type AgendaKind = "event" | "stage" | "loading" | "design";

export interface ScheduleEntry {
  id: string;
  date: string; // yyyy-mm-dd
  kind: AgendaKind;
  eventId: string;
  eventName: string;
  title: string;
  detail: string;
  done: boolean;
  late: boolean;
  targetId?: string; // item or asset id
}

const LOADING_STAGE_IDS = ["loading", "delivery", "gladi", "tayang"];
const PALETTE: ColorKey[] = ["blue", "violet", "orange", "green", "rose", "teal"];

/** Stable color per event, by creation order. */
export function eventColor(eventId: string, events: EventRecord[]): ColorKey {
  const order = [...events].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const idx = Math.max(0, order.findIndex((e) => e.id === eventId));
  return PALETTE[idx % PALETTE.length];
}

/**
 * Every dated thing across all (non-archived) events between `from` and `to`, inclusive:
 * event start/end, stage plan dates, loading-in dates and design deadlines.
 */
export function collectSchedule(
  data: Pick<AppData, "events" | "items" | "assets">,
  from: string,
  to: string,
  today: Date,
): ScheduleEntry[] {
  const out: ScheduleEntry[] = [];
  const inRange = (d?: string): d is string => Boolean(d) && (d as string) >= from && (d as string) <= to;
  const todayIso = toIso(today);
  for (const ev of data.events) {
    if (ev.archived) continue;
    const name = ev.info.name;
    if (inRange(ev.info.startDate)) {
      out.push({ id: `${ev.id}_start`, date: ev.info.startDate, kind: "event", eventId: ev.id, eventName: name, title: `${name} dimulai`, detail: ev.info.location, done: ev.info.startDate <= todayIso, late: false });
    }
    if (inRange(ev.info.endDate) && ev.info.endDate !== ev.info.startDate) {
      out.push({ id: `${ev.id}_end`, date: ev.info.endDate, kind: "event", eventId: ev.id, eventName: name, title: `${name} berakhir`, detail: ev.info.location, done: ev.info.endDate < todayIso, late: false });
    }
    for (const item of data.items) {
      if (item.eventId !== ev.id || item.archived) continue;
      const pillar = ev.pillars.find((p) => p.id === item.pillarId);
      for (const st of pillar?.stages ?? []) {
        const p = item.stages[st.id];
        if (!inRange(p?.planDate)) continue;
        const done = Boolean(p?.actualDate);
        out.push({
          id: `${item.id}_${st.id}`, date: p.planDate as string,
          kind: LOADING_STAGE_IDS.includes(st.id) ? "loading" : "stage",
          eventId: ev.id, eventName: name, title: `${st.name} · ${item.name}`, detail: pillar?.name ?? "",
          done, late: !done && (p.planDate as string) < todayIso, targetId: item.id,
        });
      }
    }
    for (const a of data.assets) {
      if (a.eventId !== ev.id || a.archived || !inRange(a.deadline)) continue;
      const done = a.stage === "final";
      out.push({
        id: `${a.id}_deadline`, date: a.deadline as string, kind: "design", eventId: ev.id, eventName: name,
        title: `Tenggat design · ${a.name}`, detail: `${a.group} · ${a.size}`, done,
        late: !done && (a.deadline as string) < todayIso, targetId: a.id,
      });
    }
  }
  const kindOrder: Record<AgendaKind, number> = { event: 0, loading: 1, stage: 2, design: 3 };
  return out.sort((a, b) => a.date.localeCompare(b.date) || kindOrder[a.kind] - kindOrder[b.kind] || a.title.localeCompare(b.title));
}

/** Preparation window: from the earliest plan date of the event's work up to the day before it starts. */
export function prepWindow(ev: EventRecord, data: Pick<AppData, "items" | "assets">): { start: string; end: string } | undefined {
  const dates: string[] = [];
  data.items.filter((i) => i.eventId === ev.id && !i.archived).forEach((i) => Object.values(i.stages).forEach((p) => p.planDate && dates.push(p.planDate)));
  data.assets.filter((a) => a.eventId === ev.id && !a.archived).forEach((a) => a.deadline && dates.push(a.deadline));
  const before = dates.filter((d) => d < ev.info.startDate).sort();
  if (before.length === 0) return undefined;
  const dayBefore = parseDate(ev.info.startDate);
  dayBefore.setDate(dayBefore.getDate() - 1);
  return { start: before[0], end: toIso(dayBefore) };
}

/** The upcoming event that starts soonest (running events are not "next"). */
export function nextEvent(events: EventRecord[], today: Date): EventRecord | undefined {
  return events
    .filter((e) => !e.archived && eventPhase(e.info, today) === "persiapan")
    .sort((a, b) => a.info.startDate.localeCompare(b.info.startDate))[0];
}

export function runningEvents(events: EventRecord[], today: Date): EventRecord[] {
  return events.filter((e) => !e.archived && eventPhase(e.info, today) === "berlangsung");
}

/** Monday of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (out.getDay() + 6) % 7; // Mon = 0
  out.setDate(out.getDate() - offset);
  return out;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** 6×7 (or 5×7) Monday-first grid that covers the whole month. */
export function monthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const start = startOfWeek(first);
  const weeks: Date[][] = [];
  for (let cur = start; cur <= last || weeks.length === 0; cur = addDays(cur, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cur, i)));
  }
  return weeks;
}

/** Events overlapping [from, to]. */
export function eventsBetween(events: EventRecord[], from: string, to: string): EventRecord[] {
  return events.filter((e) => !e.archived && e.info.startDate <= to && e.info.endDate >= from);
}

export function daysUntil(today: Date, iso: string): number {
  return daysBetween(today, parseDate(iso));
}
