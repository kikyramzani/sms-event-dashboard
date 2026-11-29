"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { KanbanSquare, Plus, Ruler } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { AssetCard } from "@/components/design/AssetCard";
import { AssetSheet } from "@/components/design/AssetSheet";
import { AddAssetSheet } from "@/components/design/AddAssetSheet";
import { SizingCatalog } from "@/components/design/SizingCatalog";
import { useCurrentUser, useToday, useEventScope } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { can, DESIGN_STAGES } from "@/lib/permissions";

const COLUMN_BG: Record<string, string> = {
  brief: "bg-sunken", draft: "bg-blue-soft/50", revisi: "bg-warn-soft/60", spv: "bg-violet-soft/60", head: "bg-violet-soft/60", final: "bg-ok-soft/60",
};

function DesignView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const openId = sp.get("asset") ?? undefined;
  const view = sp.get("view") === "katalog" ? "katalog" : "board";
  const [adding, setAdding] = useState(false);
  const user = useCurrentUser();
  const today = useToday();
  const { assets } = useEventScope();
  const users = useStore((s) => s.users);
  const visible = assets.filter((a) => !a.archived);

  const setParam = (k: string, v?: string) => {
    const next = new URLSearchParams(sp.toString());
    if (v) next.set(k, v); else next.delete(k);
    router.replace(next.toString() ? `${pathname}?${next}` : pathname, { scroll: false });
  };
  const waitingForMe = (stage: string) => (stage === "spv" && user?.role === "spv_design") || (stage === "head" && user?.role === "head_ep");
  const totalRevisions = visible.reduce((s, a) => s + a.revisions, 0);
  const finals = visible.filter((a) => a.stage === "final").length;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Papan Design</h1>
          <p className="mt-1 text-sm text-muted">
            {finals}/{visible.length} aset final · {totalRevisions} revisi tercatat · alur Staff Design → Supervisor Design → Head of E&amp;P
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Tampilan">
            {[{ id: "board", label: "Board", icon: KanbanSquare }, { id: "katalog", label: "Sizing Asset / Media Promo SMS", icon: Ruler }].map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setParam("view", id === "board" ? undefined : id)}
                className={clsx("inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold", view === id ? "bg-ink text-white" : "text-ink-2 hover:bg-sunken")}>
                <Icon className="size-3.5" /> <span className={id === "katalog" ? "hidden sm:inline" : ""}>{label}</span>{id === "katalog" ? <span className="sm:hidden">Sizing</span> : null}
              </button>
            ))}
          </div>
          {can(user?.role, "design.upload") || can(user?.role, "design.manage") ? (
            <Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" /> Aset</Button>
          ) : null}
        </div>
      </div>

      {view === "board" ? (
        <div className="scroll-x -mx-4 snap-x snap-mandatory scroll-px-4 px-4 sm:mx-0 sm:snap-none sm:px-0">
          <div className="grid grid-cols-[repeat(6,minmax(248px,1fr))] gap-3 pb-2">
            {DESIGN_STAGES.map((st) => {
              const col = visible.filter((a) => a.stage === st.id);
              return (
                <section key={st.id} className={clsx("flex snap-start flex-col gap-2.5 rounded-[var(--radius-card)] p-2.5", COLUMN_BG[st.id])} aria-label={st.label}>
                  <header className="flex items-center justify-between px-1.5 pt-1">
                    <div>
                      <h2 className="text-sm font-bold">{st.label}</h2>
                      <p className="text-[11px] text-muted">{st.hint}</p>
                    </div>
                    <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-bold num">{col.length}</span>
                  </header>
                  {col.map((a) => (
                    <AssetCard key={a.id} asset={a} today={today} pic={users.find((u) => u.id === a.picId)} waitingForMe={waitingForMe(a.stage)} onOpen={() => setParam("asset", a.id)} />
                  ))}
                  {col.length === 0 ? <p className="rounded-xl border border-dashed border-line-2 px-2 py-6 text-center text-[11px] text-muted">Kosong</p> : null}
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <SizingCatalog assets={visible} users={users} onOpen={(id) => setParam("asset", id)} />
      )}

      <AssetSheet assetId={openId} onClose={() => setParam("asset")} />
      <AddAssetSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

export default function DesignPage() {
  return (
    <Suspense fallback={null}>
      <DesignView />
    </Suspense>
  );
}
