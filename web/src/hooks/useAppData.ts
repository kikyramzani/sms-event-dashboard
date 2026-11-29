"use client";

import { useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useStore } from "@/lib/store";
import { startOfDay } from "@/lib/calc";
import { buildItemViews } from "@/lib/derive";
import { defaultEventId, scopeFor } from "@/lib/events";
import type { EventScope } from "@/lib/types";

/** Loads persisted data from localStorage once on the client. */
export function useStoreHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
    if (useStore.persist.hasHydrated()) setHydrated(true);
    else void useStore.persist.rehydrate();
    return unsub;
  }, []);
  return hydrated;
}

export function useToday(): Date {
  const [today] = useState(() => startOfDay(new Date()));
  return today;
}

export function useCurrentUser() {
  return useStore((s) => s.users.find((u) => u.id === s.currentUserId));
}

/** Id of the event currently open; falls back to the nearest running/upcoming event. */
export function useActiveEventId(): string | undefined {
  const today = useToday();
  const { events, activeEventId } = useStore(useShallow((s) => ({ events: s.events, activeEventId: s.activeEventId })));
  if (activeEventId && events.some((e) => e.id === activeEventId)) return activeEventId;
  return defaultEventId(events, today);
}

const EMPTY_SCOPE: EventScope = {
  eventId: "",
  event: { name: "Belum ada event", theme: "", startDate: "2027-01-01", endDate: "2027-01-01", location: "", description: "", revenueBudget: 0, revenueActual: 0 },
  pillars: [],
  settings: { targetCurve: [], warnAt: 0.8, dueSoonDays: 3 },
  items: [],
  assets: [],
  users: [],
};

/** Everything that belongs to the open event: info, pillars, settings, items, assets. */
export function useEventScope(): EventScope {
  const eventId = useActiveEventId();
  const data = useStore(useShallow((s) => ({ events: s.events, items: s.items, assets: s.assets, users: s.users })));
  return useMemo(() => (eventId ? scopeFor(data, eventId) : undefined) ?? { ...EMPTY_SCOPE, users: data.users }, [data, eventId]);
}

export function useItemViews() {
  const today = useToday();
  const scope = useEventScope();
  return useMemo(() => buildItemViews(scope, today), [scope, today]);
}
