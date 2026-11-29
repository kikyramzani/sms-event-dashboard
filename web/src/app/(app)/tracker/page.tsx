"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { Button, EmptyState } from "@/components/ui/primitives";
import { STATUS_ORDER } from "@/components/ui/StatusBadge";
import { TrackerFilters, type FilterState } from "@/components/tracker/TrackerFilters";
import { ItemCards, ItemTable } from "@/components/tracker/ItemList";
import { ItemSheet } from "@/components/tracker/ItemSheet";
import { AddItemSheet } from "@/components/tracker/AddItemSheet";
import { ColumnMenu } from "@/components/tracker/ColumnMenu";
import { StageLegend } from "@/components/tracker/StageDots";
import { useCurrentUser, useItemViews, useToday, useEventScope } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { can } from "@/lib/permissions";
import type { ItemStatus } from "@/lib/types";

function readFilters(sp: URLSearchParams): FilterState {
  const status = sp.get("status");
  return {
    pillar: sp.get("pillar") ?? "all",
    status: status && (STATUS_ORDER as string[]).includes(status) ? (status as ItemStatus) : "all",
    q: sp.get("q") ?? "",
    late: sp.get("late") === "1",
    mine: sp.get("mine") === "1",
    archived: sp.get("archived") === "1",
  };
}

function TrackerView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filters = readFilters(sp);
  const openId = sp.get("item") ?? undefined;
  const [adding, setAdding] = useState(false);

  const user = useCurrentUser();
  const today = useToday();
  const views = useItemViews();
  const { pillars, settings } = useEventScope();
  const columns = useStore((s) => s.columns);
  const setArchived = useStore((s) => s.setArchived);
  const canManage = can(user?.role, "item.manage");

  const setParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [sp, router, pathname],
  );

  const onFilter = (patch: Partial<FilterState>) => {
    const toParam = (k: keyof FilterState, v: FilterState[keyof FilterState]) =>
      typeof v === "boolean" ? (v ? "1" : undefined) : v === "all" || v === "" ? undefined : String(v);
    setParams(Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, toParam(k as keyof FilterState, v)])));
  };

  const activePillars = pillars.filter((p) => !p.archived);
  const scoped = views.filter((v) => v.item.archived === filters.archived);
  const pillarCounts = useMemo(
    () => Object.fromEntries(activePillars.map((p) => [p.id, scoped.filter((v) => v.item.pillarId === p.id).length])),
    [activePillars, scoped],
  );

  const q = filters.q.trim().toLowerCase();
  const list = scoped.filter((v) => {
    if (filters.pillar !== "all" && v.item.pillarId !== filters.pillar) return false;
    if (filters.status !== "all" && v.status !== filters.status) return false;
    if (filters.late && v.overdue.length === 0) return false;
    if (filters.mine && v.item.picId !== user?.id) return false;
    if (!q) return true;
    const hay = [v.item.name, v.item.vendor, v.item.zone, v.item.note, v.pic?.name, v.pillar?.name, v.item.subProgram].join(" ").toLowerCase();
    return hay.includes(q);
  });
  const archivedCount = views.filter((v) => v.item.archived).length;

  const listProps = {
    views: list, today, columns, soonDays: settings.dueSoonDays,
    onOpen: (id: string) => setParams({ item: id }),
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Tracker</h1>
          <p className="mt-1 text-sm text-muted">Semua item per pilar beserta tahapan, PIC, dan anggarannya.</p>
        </div>
        <div className="flex gap-2">
          <span className="hidden md:block"><ColumnMenu /></span>
          {canManage ? <Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" /> Tambah Item</Button> : null}
        </div>
      </div>

      <TrackerFilters value={filters} onChange={onFilter} pillars={activePillars} pillarCounts={pillarCounts} total={scoped.length} archivedCount={archivedCount} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted"><b className="text-ink-2 num">{list.length}</b> item ditampilkan{filters.archived ? " (tersembunyi, tidak dihitung)" : ""}</p>
        <StageLegend />
      </div>

      {list.length === 0 ? (
        <EmptyState title="Tidak ada item yang cocok" hint="Ubah filter atau kata pencarian." action={<Button size="sm" onClick={() => router.replace(pathname)}>Reset filter</Button>} />
      ) : (
        <>
          <ItemTable {...listProps} onToggleHide={canManage ? (id, archived) => setArchived(id, archived) : undefined} />
          <ItemCards {...listProps} />
        </>
      )}

      <ItemSheet itemId={openId} onClose={() => setParams({ item: undefined })} />
      {canManage ? (
        <AddItemSheet open={adding} onClose={() => setAdding(false)} defaultPillar={filters.pillar}
          onCreated={(id) => { setAdding(false); setParams({ item: id }); }} />
      ) : null}
    </div>
  );
}

export default function TrackerPage() {
  return (
    <Suspense fallback={null}>
      <TrackerView />
    </Suspense>
  );
}
