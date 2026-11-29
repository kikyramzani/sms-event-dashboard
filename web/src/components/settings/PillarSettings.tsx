"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button, Card, CardHeader, PillarIcon, TONE } from "@/components/ui/primitives";
import { Input } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/format";
import type { ColorKey, IconKey, Pillar, StageDef } from "@/lib/types";
import { useEventScope } from "@/hooks/useAppData";

const COLORS: ColorKey[] = ["blue", "violet", "green", "orange", "rose", "teal"];
const ICONS: IconKey[] = ["mic", "sparkles", "megaphone", "ticket", "truck", "box"];

function sum(stages: StageDef[]) {
  return stages.reduce((s, x) => s + x.weight, 0);
}

function StageEditor({ pillar, disabled }: { pillar: Pillar; disabled: boolean }) {
  const updatePillar = useStore((s) => s.updatePillar);
  const set = (stages: StageDef[]) => updatePillar(pillar.id, { stages });
  const total = sum(pillar.stages);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= pillar.stages.length) return;
    const next = [...pillar.stages];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
  };
  return (
    <div className="grid gap-2">
      {pillar.stages.map((s, i) => (
        <div key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1.5 rounded-xl border border-line/70 p-2 sm:grid-cols-[1fr_auto_auto] sm:border-0 sm:p-0">
          <Input defaultValue={s.name} key={s.name} disabled={disabled} aria-label="Nama tahap" className="col-span-2 h-9 sm:col-span-1"
            onBlur={(e) => e.target.value.trim() && set(pillar.stages.map((x) => (x.id === s.id ? { ...x, name: e.target.value.trim() } : x)))} />
          <label className="flex items-center gap-1.5 text-xs text-muted">
            <Input type="number" min={0} max={100} defaultValue={s.weight} key={`${s.id}${s.weight}`} disabled={disabled} aria-label={`Bobot ${s.name}`} className="h-9 w-16 num"
              onBlur={(e) => set(pillar.stages.map((x) => (x.id === s.id ? { ...x, weight: Math.max(0, Number(e.target.value) || 0) } : x)))} />
            %
          </label>
          <span className="flex justify-end">
            <button type="button" disabled={disabled || i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-sunken disabled:opacity-30" aria-label="Naikkan"><ArrowUp className="size-4" /></button>
            <button type="button" disabled={disabled || i === pillar.stages.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-sunken disabled:opacity-30" aria-label="Turunkan"><ArrowDown className="size-4" /></button>
            <button type="button" disabled={disabled || pillar.stages.length <= 1} onClick={() => set(pillar.stages.filter((x) => x.id !== s.id))} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-bad-soft hover:text-bad disabled:opacity-30" aria-label={`Hapus tahap ${s.name}`}><Trash2 className="size-4" /></button>
          </span>
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" variant="ghost" disabled={disabled} onClick={() => set([...pillar.stages, { id: uid("st"), name: "Tahap baru", weight: 0 }])}><Plus className="size-3.5" /> Tambah tahap</Button>
        <span className={clsx("text-xs font-bold num", total === 100 ? "text-ok" : "text-warn")}>
          Total bobot {total}%{total !== 100 ? " · progres tetap dihitung proporsional" : ""}
        </span>
      </div>
    </div>
  );
}

export function PillarSettings({ disabled }: { disabled: boolean }) {
  const { pillars } = useEventScope();
  const updatePillar = useStore((s) => s.updatePillar);
  const addPillar = useStore((s) => s.addPillar);
  const [openId, setOpenId] = useState<string | null>(pillars[0]?.id ?? null);
  const [newName, setNewName] = useState("");
  const active = pillars.filter((p) => !p.archived);
  const weightTotal = active.reduce((s, p) => s + p.weight, 0);

  return (
    <Card className="p-5">
      <CardHeader title="Pilar, tahapan & bobot" subtitle="Bobot pilar menentukan kontribusinya ke Kesiapan Keseluruhan. Bobot tahap menentukan progres item."
        action={<span className={clsx("rounded-full px-2.5 py-1 text-xs font-bold num", weightTotal === 100 ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}>Σ pilar {weightTotal}%</span>} />
      <ul className="mt-4 grid gap-2">
        {pillars.map((p) => {
          const open = openId === p.id;
          return (
            <li key={p.id} className={clsx("rounded-2xl border", open ? "border-brand/30" : "border-line", p.archived && "opacity-60")}>
              <div className="flex flex-wrap items-center gap-3 p-3">
                <button type="button" onClick={() => setOpenId(open ? null : p.id)} className="flex min-w-0 basis-full items-center gap-3 text-left sm:basis-0 sm:flex-1" aria-expanded={open}>
                  <PillarIcon icon={p.icon} color={p.color} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{p.name}{p.archived ? " (disembunyikan)" : ""}</span>
                    <span className="block text-xs text-muted">{p.stages.length} tahap: {p.stages.map((s) => s.name).join(" → ")}</span>
                  </span>
                </button>
                <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-muted">
                  Bobot pilar
                  <Input type="number" min={0} max={100} defaultValue={p.weight} key={p.weight} disabled={disabled} className="h-9 w-16 num"
                    onBlur={(e) => updatePillar(p.id, { weight: Math.max(0, Number(e.target.value) || 0) })} />
                  %
                </label>
              </div>
              {open ? (
                <div className="grid gap-4 border-t border-line p-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                    <Input defaultValue={p.name} key={p.name} disabled={disabled} aria-label="Nama pilar" onBlur={(e) => e.target.value.trim() && updatePillar(p.id, { name: e.target.value.trim() })} />
                    <Button variant="ghost" disabled={disabled} onClick={() => updatePillar(p.id, { archived: !p.archived })}>{p.archived ? "Tampilkan pilar" : "Sembunyikan pilar"}</Button>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex gap-1.5" role="radiogroup" aria-label="Warna">
                      {COLORS.map((c) => (
                        <button key={c} type="button" disabled={disabled} onClick={() => updatePillar(p.id, { color: c })} aria-label={c} aria-checked={p.color === c} role="radio"
                          className={clsx("size-7 rounded-full ring-offset-2", TONE[c].bar, p.color === c && "ring-2 ring-ink")} />
                      ))}
                    </div>
                    <div className="flex gap-1" role="radiogroup" aria-label="Ikon">
                      {ICONS.map((ic) => (
                        <button key={ic} type="button" disabled={disabled} onClick={() => updatePillar(p.id, { icon: ic })} role="radio" aria-checked={p.icon === ic} aria-label={ic}
                          className={clsx("rounded-xl", p.icon === ic && "ring-2 ring-brand")}>
                          <PillarIcon icon={ic} color={p.color} size="sm" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <StageEditor pillar={p} disabled={disabled} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {!disabled ? (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newName.trim()) { addPillar(newName.trim()); setNewName(""); } }}>
          <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nama pilar baru, mis. Merchandise" aria-label="Nama pilar baru" />
          <Button type="submit" variant="secondary" disabled={!newName.trim()}><Plus className="size-4" /> Pilar</Button>
        </form>
      ) : null}
    </Card>
  );
}
