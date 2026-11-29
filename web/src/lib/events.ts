import { daysBetween, parseDate } from "./calc";
import { DEFAULT_COLUMNS, DEFAULT_PILLARS, DEFAULT_SETTINGS, SEED_EVENT_ID, migrateUsers } from "./seed";
import type {
  Activity, AppData, Comment, DesignAsset, EventInfo, EventPhase, EventRecord, EventScope, Item, Pillar, Settings, User,
} from "./types";

/** Phase follows the dates: before start = persiapan, between = berlangsung, after end = selesai. */
export function eventPhase(info: Pick<EventInfo, "startDate" | "endDate">, today: Date): EventPhase {
  if (daysBetween(today, parseDate(info.startDate)) > 0) return "persiapan";
  if (daysBetween(today, parseDate(info.endDate)) >= 0) return "berlangsung";
  return "selesai";
}

export const PHASE_LABEL: Record<EventPhase, string> = {
  persiapan: "Persiapan",
  berlangsung: "Berlangsung",
  selesai: "Selesai",
};

export function scopeFor(data: Pick<AppData, "events" | "items" | "assets" | "users">, eventId: string): EventScope | undefined {
  const ev = data.events.find((e) => e.id === eventId);
  if (!ev) return undefined;
  return {
    eventId: ev.id,
    event: ev.info,
    pillars: ev.pillars,
    settings: ev.settings,
    items: data.items.filter((i) => i.eventId === ev.id),
    assets: data.assets.filter((a) => a.eventId === ev.id),
    users: data.users,
  };
}

/** Picks the event to open by default: the nearest one that is running or upcoming. */
export function defaultEventId(events: EventRecord[], today: Date): string | undefined {
  const live = events.filter((e) => !e.archived);
  const byStart = [...live].sort((a, b) => a.info.startDate.localeCompare(b.info.startDate));
  return (
    byStart.find((e) => eventPhase(e.info, today) === "berlangsung")?.id ??
    byStart.find((e) => eventPhase(e.info, today) === "persiapan")?.id ??
    byStart[byStart.length - 1]?.id
  );
}

export interface NewEventInput {
  info: EventInfo;
  /** Copy pillars (and optionally the item list) from this event; omitted = standard template. */
  templateEventId?: string;
  copyItems: boolean;
}

function clonePillars(pillars: Pillar[]): Pillar[] {
  return pillars.map((p) => ({ ...p, stages: p.stages.map((s) => ({ ...s })) }));
}

/**
 * Builds a new event. When copying items from a template event, only the structure is kept:
 * names, pillars, PIC, qty/unit/price and budget. Dates, actuals, documents and statuses start empty.
 */
export function buildEvent(
  input: NewEventInput,
  existing: Pick<AppData, "events" | "items">,
  ids: { eventId: string; itemId: (i: number) => string },
  nowIso: string,
): { event: EventRecord; items: Item[] } {
  const template = input.templateEventId ? existing.events.find((e) => e.id === input.templateEventId) : undefined;
  const settings: Settings = template ? { ...template.settings, targetCurve: template.settings.targetCurve.map((p) => ({ ...p })) } : DEFAULT_SETTINGS;
  const event: EventRecord = {
    id: ids.eventId,
    info: input.info,
    pillars: clonePillars(template?.pillars ?? DEFAULT_PILLARS),
    settings,
    archived: false,
    createdAt: nowIso,
  };
  const items: Item[] =
    template && input.copyItems
      ? existing.items
          .filter((i) => i.eventId === template.id && !i.archived)
          .map((i, n) => ({
            id: ids.itemId(n),
            eventId: event.id,
            pillarId: i.pillarId,
            subProgram: i.subProgram,
            name: i.name,
            picId: i.picId,
            vendor: i.vendor,
            zone: i.zone,
            stages: {},
            manualStatus: "none",
            budget: { ...i.budget, committed: 0, actual: 0, payment: "belum" },
            archived: false,
            updatedAt: nowIso,
          }))
      : [];
  return { event, items };
}

export function validateEventInfo(info: Partial<EventInfo>): string | undefined {
  if (!info.name?.trim()) return "Nama event wajib diisi.";
  if (!info.startDate || !info.endDate) return "Tanggal mulai dan selesai wajib diisi.";
  if (info.endDate < info.startDate) return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
  if ((info.revenueBudget ?? 0) < 0) return "Target pendapatan tidak boleh negatif.";
  return undefined;
}

/** Shape stored before multi-event support (data version 1–2). */
interface LegacyState {
  event?: EventInfo;
  pillars?: Pillar[];
  settings?: Settings & { columns?: AppData["columns"] };
  items?: Omit<Item, "eventId">[];
  assets?: Omit<DesignAsset, "eventId">[];
  comments?: Comment[];
  activity?: Activity[];
  users?: User[];
  currentUserId?: string;
}

/** Moves single-event data into the first event so nothing saved earlier is lost. */
export function migrateToMultiEvent(old: LegacyState, nowIso: string): Partial<AppData> & { currentUserId?: string; activeEventId?: string } {
  const { users, currentUserId } = migrateUsers(old.currentUserId);
  if (!old.event) return { users, currentUserId };
  const { columns, ...settings } = old.settings ?? { ...DEFAULT_SETTINGS, columns: DEFAULT_COLUMNS };
  return {
    events: [{ id: SEED_EVENT_ID, info: old.event, pillars: old.pillars ?? DEFAULT_PILLARS, settings, archived: false, createdAt: nowIso }],
    items: (old.items ?? []).map((i) => ({ ...i, eventId: SEED_EVENT_ID })),
    assets: (old.assets ?? []).map((a) => ({ ...a, eventId: SEED_EVENT_ID })),
    comments: old.comments ?? [],
    activity: (old.activity ?? []).map((a) => ({ ...a, eventId: SEED_EVENT_ID })),
    columns: columns ?? DEFAULT_COLUMNS,
    users,
    currentUserId,
    activeEventId: SEED_EVENT_ID,
  };
}
