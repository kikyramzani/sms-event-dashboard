"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DATA_VERSION, SEED_EVENT_ID, createSeed } from "./seed";
import { buildEvent, migrateToMultiEvent, type NewEventInput } from "./events";
import { uid } from "./format";
import { toIso } from "./calc";
import type {
  AppData, ColumnPrefs, DesignAsset, DesignStage, EventInfo, EventRecord, Item, ItemBudget, ManualStatus,
  Pillar, Settings, StageProgress, TargetPoint,
} from "./types";

/**
 * Local data store (demo mode): data lives in this browser's localStorage.
 * Every mutation returns new objects so the store can later be swapped for
 * a shared backend (Supabase) behind the same action names.
 */
export interface StoreState extends AppData {
  currentUserId?: string;
  activeEventId?: string;
  login: (userId: string) => void;
  logout: () => void;
  resetDemo: () => void;

  setActiveEvent: (eventId: string) => void;
  createEvent: (input: NewEventInput) => string;
  setEventArchived: (eventId: string, archived: boolean) => void;
  deleteEvent: (eventId: string) => void;

  addItem: (input: Omit<Item, "id" | "eventId" | "updatedAt" | "archived" | "manualStatus" | "stages"> & { stages?: Item["stages"] }) => string;
  updateItem: (id: string, patch: Partial<Omit<Item, "id" | "stages" | "budget">>) => void;
  updateStage: (id: string, stageId: string, patch: StageProgress) => void;
  updateBudget: (id: string, patch: Partial<ItemBudget>) => void;
  setManualStatus: (id: string, status: ManualStatus, reason?: string) => void;
  setArchived: (id: string, archived: boolean) => void;
  deleteItem: (id: string) => void;

  addComment: (targetId: string, text: string) => void;

  addAsset: (input: Omit<DesignAsset, "id" | "eventId" | "versions" | "revisions" | "archived" | "stage">) => void;
  updateAsset: (id: string, patch: Partial<Omit<DesignAsset, "id">>) => void;
  uploadVersion: (id: string, note: string, link?: string) => void;
  moveAsset: (id: string, stage: DesignStage, feedback?: string) => void;

  updateEvent: (patch: Partial<EventInfo>) => void;
  updatePillar: (id: string, patch: Partial<Omit<Pillar, "id">>) => void;
  addPillar: (name: string) => void;
  setTargetCurve: (curve: TargetPoint[]) => void;
  updateSettings: (patch: Partial<Omit<Settings, "targetCurve">>) => void;
  setColumns: (patch: Partial<ColumnPrefs>) => void;
}

const nowIso = () => new Date().toISOString();

export const useStore = create<StoreState>()(
  persist(
    (set, get) => {
      const log = (text: string, targetId?: string) => {
        const userId = get().currentUserId ?? "system";
        const eventId = get().activeEventId;
        set((s) => ({ activity: [{ id: uid("a"), eventId, userId, text, targetId, at: nowIso() }, ...s.activity].slice(0, 500) }));
      };
      const patchEvent = (fn: (ev: EventRecord) => EventRecord) =>
        set((s) => ({ events: s.events.map((ev) => (ev.id === s.activeEventId ? fn(ev) : ev)) }));
      const patchItem = (id: string, fn: (it: Item) => Item) =>
        set((s) => ({ items: s.items.map((it) => (it.id === id ? { ...fn(it), updatedAt: nowIso() } : it)) }));
      const itemName = (id: string) => get().items.find((i) => i.id === id)?.name ?? "item";

      return {
        ...createSeed(),
        currentUserId: undefined,
        activeEventId: SEED_EVENT_ID,
        login: (userId) => set({ currentUserId: userId }),
        logout: () => set({ currentUserId: undefined }),
        resetDemo: () => set((s) => ({ ...createSeed(), currentUserId: s.currentUserId, activeEventId: SEED_EVENT_ID })),

        setActiveEvent: (eventId) => set({ activeEventId: eventId }),
        createEvent: (input) => {
          const eventId = uid("ev");
          const { event, items } = buildEvent(input, get(), { eventId, itemId: (n) => `${uid("it")}${n}` }, nowIso());
          set((s) => ({ events: [...s.events, event], items: [...s.items, ...items], activeEventId: eventId }));
          log(`membuat event ${event.info.name}${items.length ? ` (${items.length} item disalin)` : ""}`);
          return eventId;
        },
        setEventArchived: (eventId, archived) => {
          set((s) => ({ events: s.events.map((ev) => (ev.id === eventId ? { ...ev, archived } : ev)) }));
          const name = get().events.find((e) => e.id === eventId)?.info.name ?? "event";
          log(`${archived ? "mengarsipkan" : "memulihkan"} event ${name}`);
        },
        deleteEvent: (eventId) => {
          const s = get();
          const itemIds = new Set(s.items.filter((i) => i.eventId === eventId).map((i) => i.id));
          const assetIds = new Set(s.assets.filter((a) => a.eventId === eventId).map((a) => a.id));
          const remaining = s.events.filter((e) => e.id !== eventId);
          set({
            events: remaining,
            items: s.items.filter((i) => i.eventId !== eventId),
            assets: s.assets.filter((a) => a.eventId !== eventId),
            comments: s.comments.filter((c) => !itemIds.has(c.targetId) && !assetIds.has(c.targetId)),
            activity: s.activity.filter((a) => a.eventId !== eventId),
            activeEventId: s.activeEventId === eventId ? remaining.find((e) => !e.archived)?.id ?? remaining[0]?.id : s.activeEventId,
          });
        },

        addItem: (input) => {
          const id = uid("it");
          const eventId = get().activeEventId ?? SEED_EVENT_ID;
          const newItem: Item = { ...input, id, eventId, stages: input.stages ?? {}, manualStatus: "none", archived: false, updatedAt: nowIso() };
          set((s) => ({ items: [...s.items, newItem] }));
          log(`menambahkan item ${input.name}`, id);
          return id;
        },
        updateItem: (id, patch) => {
          patchItem(id, (it) => ({ ...it, ...patch }));
          log(`mengubah detail ${itemName(id)}`, id);
        },
        updateStage: (id, stageId, patch) => {
          const doneBy = patch.actualDate ? get().currentUserId : undefined;
          patchItem(id, (it) => ({
            ...it,
            // An item that gets a new actual date is no longer waiting for approval.
            manualStatus: patch.actualDate && it.manualStatus === "waiting" ? "none" : it.manualStatus,
            stages: { ...it.stages, [stageId]: { ...it.stages[stageId], ...patch, ...(doneBy ? { doneBy } : {}) } },
          }));
          const item = get().items.find((i) => i.id === id);
          const pillar = get().events.find((e) => e.id === item?.eventId)?.pillars.find((p) => p.id === item?.pillarId);
          const stageName = pillar?.stages.find((st) => st.id === stageId)?.name ?? stageId;
          const verb = patch.actualDate ? "menandai selesai" : "mengubah jadwal";
          log(`${verb} tahap ${stageName} · ${itemName(id)}`, id);
        },
        updateBudget: (id, patch) => {
          patchItem(id, (it) => {
            const next = { ...it.budget, ...patch };
            const recalc = patch.qty !== undefined || patch.unitPrice !== undefined;
            return { ...it, budget: recalc && patch.amount === undefined ? { ...next, amount: next.qty * next.unitPrice } : next };
          });
          log(`memperbarui anggaran ${itemName(id)}`, id);
        },
        setManualStatus: (id, status, reason) => {
          const wasWaiting = get().items.find((i) => i.id === id)?.manualStatus === "waiting";
          patchItem(id, (it) => ({ ...it, manualStatus: status, blockedReason: status === "blocked" ? reason : undefined }));
          const label =
            status === "blocked" ? `menandai Blocked: ${reason ?? ""}`
            : status === "waiting" ? "mengajukan approval"
            : wasWaiting ? "menyetujui"
            : "menghapus status manual";
          log(`${label} · ${itemName(id)}`, id);
        },
        setArchived: (id, archived) => {
          patchItem(id, (it) => ({ ...it, archived }));
          log(`${archived ? "menyembunyikan" : "memulihkan"} ${itemName(id)}`, id);
        },
        deleteItem: (id) => {
          const name = itemName(id);
          set((s) => ({ items: s.items.filter((i) => i.id !== id), comments: s.comments.filter((c) => c.targetId !== id) }));
          log(`menghapus item ${name}`);
        },

        addComment: (targetId, text) => {
          const userId = get().currentUserId;
          if (!userId || !text.trim()) return;
          set((s) => ({ comments: [...s.comments, { id: uid("c"), targetId, userId, text: text.trim(), at: nowIso() }] }));
        },

        addAsset: (input) => {
          const id = uid("as");
          const eventId = get().activeEventId ?? SEED_EVENT_ID;
          set((s) => ({ assets: [...s.assets, { ...input, id, eventId, stage: "brief", revisions: 0, versions: [], archived: false }] }));
          log(`menambahkan aset design ${input.name}`, id);
        },
        updateAsset: (id, patch) => set((s) => ({ assets: s.assets.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
        uploadVersion: (id, note, link) => {
          const by = get().currentUserId ?? "system";
          const safeLink = link && /^https?:\/\//i.test(link.trim()) ? link.trim() : undefined;
          set((s) => ({
            assets: s.assets.map((a) => {
              if (a.id !== id) return a;
              const v = a.versions.length + 1;
              const stage: DesignStage = a.stage === "brief" ? "draft" : a.stage === "revisi" ? "spv" : a.stage;
              return { ...a, stage, versions: [...a.versions, { v, note: note || `Versi ${v}`, at: nowIso(), by, link: safeLink }] };
            }),
          }));
          const a = get().assets.find((x) => x.id === id);
          log(`mengunggah v${a?.versions.length ?? 1} · ${a?.name ?? "aset"}`, id);
        },
        moveAsset: (id, stage, feedback) => {
          const before = get().assets.find((a) => a.id === id);
          set((s) => ({
            assets: s.assets.map((a) =>
              a.id === id ? { ...a, stage, revisions: stage === "revisi" && a.stage !== "revisi" ? a.revisions + 1 : a.revisions } : a,
            ),
          }));
          if (feedback?.trim()) get().addComment(id, feedback);
          const text = stage === "revisi" ? "meminta revisi" : stage === "final" ? "menyetujui final" : stage === "head" ? "menyetujui (SPV)" : `memindahkan ke ${stage}`;
          log(`${text} · ${before?.name ?? "aset"}`, id);
        },

        updateEvent: (patch) => patchEvent((ev) => ({ ...ev, info: { ...ev.info, ...patch } })),
        updatePillar: (id, patch) =>
          patchEvent((ev) => ({ ...ev, pillars: ev.pillars.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
        addPillar: (name) =>
          patchEvent((ev) => ({
            ...ev,
            pillars: [...ev.pillars, {
              id: uid("p"), name, icon: "box", color: "rose", weight: 10, archived: false,
              stages: [{ id: "mulai", name: "Mulai", weight: 50 }, { id: "selesai", name: "Selesai", weight: 50 }],
            }],
          })),
        setTargetCurve: (curve) => patchEvent((ev) => ({ ...ev, settings: { ...ev.settings, targetCurve: curve } })),
        updateSettings: (patch) => patchEvent((ev) => ({ ...ev, settings: { ...ev.settings, ...patch } })),
        setColumns: (patch) => set((s) => ({ columns: { ...s.columns, ...patch } })),
      };
    },
    {
      name: "sms-event-dashboard",
      version: DATA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, fromVersion) => {
        if (fromVersion < 3) {
          const legacy = (persisted ?? {}) as Parameters<typeof migrateToMultiEvent>[0];
          return { ...createSeed(), ...migrateToMultiEvent(legacy, nowIso()) } as StoreState;
        }
        return persisted as StoreState;
      },
      skipHydration: true,
    },
  ),
);

export const todayIso = () => toIso(new Date());
