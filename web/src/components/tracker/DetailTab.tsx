"use client";

import { useMemo } from "react";
import clsx from "clsx";
import { Field, Input, Select, Textarea, parseNumber } from "@/components/ui/Field";
import { ProgressBar } from "@/components/ui/primitives";
import { budgetLevel, itemBudgetRatio, summarizeBudget } from "@/lib/calc";
import { pct, rupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Item, PaymentStatus } from "@/lib/types";
import { useEventScope } from "@/hooks/useAppData";

interface Props {
  item: Item;
  canEdit: boolean;
  canManage: boolean;
  canBudget: boolean;
}

function MoneyInput({ value, onCommit, disabled, id }: { value: number; onCommit: (n: number) => void; disabled: boolean; id: string }) {
  return (
    <Input id={id} inputMode="numeric" disabled={disabled} defaultValue={value ? value.toLocaleString("id-ID") : ""} key={value}
      placeholder="0" className="num"
      onBlur={(e) => { const n = parseNumber(e.target.value); if (n !== value) onCommit(n); }} />
  );
}

export function DetailTab({ item, canEdit, canManage, canBudget }: Props) {
  const { pillars, items, settings } = useEventScope();
  const users = useStore((s) => s.users);
  const updateItem = useStore((s) => s.updateItem);
  const updateBudget = useStore((s) => s.updateBudget);

  const ratio = itemBudgetRatio(item);
  const level = budgetLevel(ratio, item.budget.amount, settings.warnAt);
  const pillarBudget = useMemo(() => summarizeBudget(items.filter((i) => i.pillarId === item.pillarId), settings), [items, item.pillarId, settings]);
  const pillarName = pillars.find((p) => p.id === item.pillarId)?.name;
  const editors = users.filter((u) => u.role !== "head_mkt");

  return (
    <div className="grid gap-6">
      <section className="grid gap-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-muted">Detail</h3>
        <Field label="Nama item">
          <Input defaultValue={item.name} key={item.name} disabled={!canManage} onBlur={(e) => e.target.value.trim() && e.target.value !== item.name && updateItem(item.id, { name: e.target.value.trim() })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pilar">
            <Select value={item.pillarId} disabled={!canManage} onChange={(e) => updateItem(item.id, { pillarId: e.target.value })}>
              {pillars.filter((p) => !p.archived || p.id === item.pillarId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label="Sub-program">
            <Input defaultValue={item.subProgram} key={item.subProgram} disabled={!canManage} onBlur={(e) => e.target.value !== item.subProgram && updateItem(item.id, { subProgram: e.target.value })} />
          </Field>
          <Field label="PIC">
            <Select value={item.picId ?? ""} disabled={!canManage} onChange={(e) => updateItem(item.id, { picId: e.target.value || undefined })}>
              <option value="">Tanpa PIC</option>
              {editors.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
          <Field label="D-Day">
            <Input type="date" value={item.dDay ?? ""} disabled={!canManage} onChange={(e) => updateItem(item.id, { dDay: e.target.value || undefined })} />
          </Field>
          <Field label="Vendor">
            <Input defaultValue={item.vendor ?? ""} key={`v${item.vendor}`} disabled={!canEdit} placeholder="Nama vendor" onBlur={(e) => e.target.value !== (item.vendor ?? "") && updateItem(item.id, { vendor: e.target.value || undefined })} />
          </Field>
          <Field label="Zona / lokasi">
            <Input defaultValue={item.zone ?? ""} key={`z${item.zone}`} disabled={!canEdit} placeholder="Atrium, lobby…" onBlur={(e) => e.target.value !== (item.zone ?? "") && updateItem(item.id, { zone: e.target.value || undefined })} />
          </Field>
        </div>
        <Field label="Catatan">
          <Textarea defaultValue={item.note ?? ""} key={`n${item.note}`} disabled={!canEdit} onBlur={(e) => e.target.value !== (item.note ?? "") && updateItem(item.id, { note: e.target.value || undefined })} />
        </Field>
      </section>

      <section className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-muted">Anggaran</h3>
          <span className={clsx("text-xs font-bold", level === "over" ? "text-bad" : level === "warn" ? "text-warn" : "text-ok")}>Terpakai {pct(ratio)}</span>
        </div>
        <ProgressBar value={Math.min(ratio, 1)} tone={level === "over" ? "bg-bad" : level === "warn" ? "bg-gold" : "bg-ok"} label="Pemakaian anggaran" />
        <div className="grid grid-cols-3 gap-3">
          <Field label="Qty"><Input type="number" min={0} defaultValue={item.budget.qty} key={`q${item.budget.qty}`} disabled={!canManage} onBlur={(e) => Number(e.target.value) !== item.budget.qty && updateBudget(item.id, { qty: Number(e.target.value) })} /></Field>
          <Field label="Satuan"><Input defaultValue={item.budget.unit} key={`u${item.budget.unit}`} disabled={!canManage} onBlur={(e) => e.target.value !== item.budget.unit && updateBudget(item.id, { unit: e.target.value })} /></Field>
          <Field label="Harga satuan"><MoneyInput id="b-unit" value={item.budget.unitPrice} disabled={!canManage} onCommit={(n) => updateBudget(item.id, { unitPrice: n })} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Anggaran (Rp)" hint="Bisa berbeda dari qty × harga, mis. termasuk pasang/bongkar">
            <MoneyInput id="b-amount" value={item.budget.amount} disabled={!canManage} onCommit={(n) => updateBudget(item.id, { amount: n })} />
          </Field>
          <Field label="Status bayar">
            <Select value={item.budget.payment} disabled={!canBudget} onChange={(e) => updateBudget(item.id, { payment: e.target.value as PaymentStatus })}>
              <option value="belum">Belum dibayar</option><option value="dp">DP</option><option value="lunas">Lunas</option>
            </Select>
          </Field>
          <Field label="Terikat (PO / kontrak)"><MoneyInput id="b-commit" value={item.budget.committed} disabled={!canBudget} onCommit={(n) => updateBudget(item.id, { committed: n })} /></Field>
          <Field label="Realisasi"><MoneyInput id="b-actual" value={item.budget.actual} disabled={!canBudget} onCommit={(n) => updateBudget(item.id, { actual: n })} /></Field>
        </div>
        <p className={clsx("rounded-xl px-3 py-2.5 text-xs", pillarBudget.level === "over" ? "bg-bad-soft text-bad" : pillarBudget.level === "warn" ? "bg-warn-soft text-warn" : "bg-sunken text-ink-2")}>
          Sisa dana pilar <b>{pillarName}</b>: <b className="num">{rupiah(pillarBudget.remaining)}</b> dari {rupiah(pillarBudget.amount)} ({pct(pillarBudget.ratio)} terpakai).
        </p>
      </section>
    </div>
  );
}
