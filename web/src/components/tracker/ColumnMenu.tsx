"use client";

import { useState } from "react";
import { Columns3 } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import type { ColumnPrefs } from "@/lib/types";

const LABELS: Record<keyof ColumnPrefs, string> = {
  pic: "PIC", stages: "Tahapan", dDay: "D-Day", budget: "Anggaran", subProgram: "Sub-program",
};

export function ColumnMenu() {
  const columns = useStore((s) => s.columns);
  const setColumns = useStore((s) => s.setColumns);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button onClick={() => setOpen((v) => !v)} aria-expanded={open}><Columns3 className="size-4" /> Kolom</Button>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-10 cursor-default" aria-label="Tutup" onClick={() => setOpen(false)} />
          <div className="anim-fade absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-pop)]">
            <p className="px-2 pb-1 pt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Tampilkan kolom</p>
            {(Object.keys(LABELS) as (keyof ColumnPrefs)[]).map((k) => (
              <label key={k} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-sunken">
                <input type="checkbox" checked={columns[k]} onChange={(e) => setColumns({ [k]: e.target.checked })} className="size-4 accent-[var(--color-brand)]" />
                {LABELS[k]}
              </label>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
