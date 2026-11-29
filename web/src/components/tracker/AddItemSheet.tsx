"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/primitives";
import { Field, Input, Select, parseNumber } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import { useEventScope } from "@/hooks/useAppData";

interface Props {
  open: boolean;
  onClose: () => void;
  defaultPillar?: string;
  onCreated: (id: string) => void;
}

export function AddItemSheet({ open, onClose, defaultPillar, onCreated }: Props) {
  const { pillars: allPillars } = useEventScope();
  const pillars = allPillars.filter((p) => !p.archived);
  const users = useStore((s) => s.users);
  const addItem = useStore((s) => s.addItem);
  const [name, setName] = useState("");
  const [pillarId, setPillarId] = useState(defaultPillar && defaultPillar !== "all" ? defaultPillar : pillars[0]?.id ?? "");
  const [subProgram, setSubProgram] = useState("CNY");
  const [picId, setPicId] = useState("");
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState("Lot");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Nama item wajib diisi.");
    if (!pillarId) return setError("Pilih pilar.");
    const q = Math.max(0, Number(qty) || 0);
    const unitPrice = parseNumber(price);
    const id = addItem({
      name: name.trim(), pillarId, subProgram, picId: picId || undefined,
      budget: { qty: q, unit: unit || "Lot", unitPrice, amount: q * unitPrice, committed: 0, actual: 0, payment: "belum" },
    });
    setName(""); setPrice(""); setError("");
    onCreated(id);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Tambah item" subtitle="Tahapan mengikuti template pilar yang dipilih. Tanggal bisa diisi setelah item dibuat.">
      <form onSubmit={submit} className="grid gap-3" id="add-item">
        <Field label="Nama item"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Lion Dance Parade" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pilar">
            <Select value={pillarId} onChange={(e) => setPillarId(e.target.value)}>
              {pillars.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label="Sub-program"><Input value={subProgram} onChange={(e) => setSubProgram(e.target.value)} /></Field>
        </div>
        <Field label="PIC">
          <Select value={picId} onChange={(e) => setPicId(e.target.value)}>
            <option value="">Tanpa PIC</option>
            {users.filter((u) => u.role !== "head_mkt").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Qty"><Input type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <Field label="Satuan"><Input value={unit} onChange={(e) => setUnit(e.target.value)} /></Field>
          <Field label="Harga satuan"><Input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" /></Field>
        </div>
        {error ? <p className="rounded-xl bg-bad-soft px-3 py-2 text-xs font-semibold text-bad" role="alert">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit">Simpan item</Button>
        </div>
      </form>
    </Sheet>
  );
}
