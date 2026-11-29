"use client";

import clsx from "clsx";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { Input } from "@/components/ui/Field";
import { daysBetween, parseDate, toIso } from "@/lib/calc";
import { relativeDays, shortDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Item, Pillar, User } from "@/lib/types";

interface Props {
  item: Item;
  pillar: Pillar;
  today: Date;
  canEdit: boolean;
  canPlan: boolean;
  users: User[];
}

export function StagesTab({ item, pillar, today, canEdit, canPlan, users }: Props) {
  const updateStage = useStore((s) => s.updateStage);
  const total = pillar.stages.reduce((s, x) => s + x.weight, 0) || 1;

  return (
    <ol className="grid gap-2.5">
      {pillar.stages.map((s, i) => {
        const p = item.stages[s.id] ?? {};
        const done = Boolean(p.actualDate);
        const d = p.planDate ? daysBetween(today, parseDate(p.planDate)) : undefined;
        const late = !done && d !== undefined && d < 0;
        const doneBy = users.find((u) => u.id === p.doneBy)?.name;
        return (
          <li key={s.id} className={clsx("rounded-2xl border p-3.5", done ? "border-ok/25 bg-ok-soft/40" : late ? "border-bad/25 bg-bad-soft/40" : "border-line")}>
            <div className="flex items-center gap-3">
              <span className={clsx("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold", done ? "bg-ok text-white" : late ? "bg-bad text-white" : "bg-sunken text-ink-2")}>
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{s.name}</p>
                <p className="text-[11px] text-muted">
                  Bobot {Math.round((s.weight / total) * 100)}%
                  {done ? ` · selesai ${shortDate(p.actualDate)}${doneBy ? ` oleh ${doneBy.split(" ")[0]}` : ""}` : d !== undefined ? ` · ${late ? `terlambat ${Math.abs(d)} hari` : relativeDays(d)}` : " · belum dijadwalkan"}
                </p>
              </div>
              {canEdit ? (
                done ? (
                  <Button size="sm" variant="ghost" onClick={() => updateStage(item.id, s.id, { actualDate: undefined })} aria-label={`Batalkan ${s.name}`}>
                    <RotateCcw className="size-3.5" /> Batal
                  </Button>
                ) : (
                  <Button size="sm" variant="success" onClick={() => updateStage(item.id, s.id, { actualDate: toIso(today) })}>
                    <Check className="size-3.5" /> Selesai
                  </Button>
                )
              ) : null}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <label className="grid min-w-0 gap-1 text-[11px] font-semibold text-muted">
                Rencana
                <Input type="date" value={p.planDate ?? ""} disabled={!canPlan} className="h-9 text-[13px]"
                  onChange={(e) => updateStage(item.id, s.id, { planDate: e.target.value || undefined })} />
              </label>
              <label className="grid min-w-0 gap-1 text-[11px] font-semibold text-muted">
                Aktual
                <Input type="date" value={p.actualDate ?? ""} disabled={!canEdit} className="h-9 text-[13px]"
                  onChange={(e) => updateStage(item.id, s.id, { actualDate: e.target.value || undefined })} />
              </label>
              <label className="col-span-2 grid min-w-0 gap-1 text-[11px] font-semibold text-muted sm:col-span-1">
                No. dokumen
                <Input value={p.docNo ?? ""} disabled={!canEdit} placeholder="SPL / SIPP / PO" className="h-9 text-[13px]"
                  onChange={(e) => updateStage(item.id, s.id, { docNo: e.target.value || undefined })} />
              </label>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
