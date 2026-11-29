"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/primitives";
import { Field, Input, Select } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import type { AssetGroup } from "@/lib/types";

const PRESETS: { name: string; group: AssetGroup; size: string }[] = [
  { name: "IG Feed", group: "Digital", size: "1080 × 1350 px" },
  { name: "IG Story / Reels cover", group: "Digital", size: "1080 × 1920 px" },
  { name: "Baliho", group: "Outdoor", size: "500 × 300 cm" },
  { name: "Umbul-umbul", group: "Outdoor", size: "100 × 320 cm" },
  { name: "Railing Banner", group: "Indoor", size: "70 × 180 cm" },
  { name: "Poster", group: "Indoor", size: "50 × 70 cm" },
];

export function AddAssetSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const users = useStore((s) => s.users);
  const addAsset = useStore((s) => s.addAsset);
  const [name, setName] = useState("");
  const [group, setGroup] = useState<AssetGroup>("Digital");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState("1");
  const [location, setLocation] = useState("");
  const [picId, setPicId] = useState("");
  const [deadline, setDeadline] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAsset({ name: name.trim(), group, size: size || "–", qty: Number(qty) || 1, location, picId: picId || undefined, deadline: deadline || undefined });
    setName(""); setSize(""); setLocation("");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Tambah aset design" subtitle="Pilih preset ukuran media promo SMS atau isi manual.">
      <form onSubmit={submit} className="grid gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" onClick={() => { setName(p.name); setGroup(p.group); setSize(p.size); }}
              className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-2 hover:border-brand hover:text-brand">{p.name}</button>
          ))}
        </div>
        <Field label="Nama aset"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kelompok">
            <Select value={group} onChange={(e) => setGroup(e.target.value as AssetGroup)}>
              {(["Key Visual", "Outdoor", "Indoor", "Digital"] as AssetGroup[]).map((g) => <option key={g}>{g}</option>)}
            </Select>
          </Field>
          <Field label="Ukuran"><Input value={size} onChange={(e) => setSize(e.target.value)} placeholder="mis. 1080 × 1350 px" /></Field>
          <Field label="Qty"><Input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <Field label="Tenggat"><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
        </div>
        <Field label="Lokasi pemasangan / kanal"><Input value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
        <Field label="PIC design">
          <Select value={picId} onChange={(e) => setPicId(e.target.value)}>
            <option value="">Tanpa PIC</option>
            {users.filter((u) => u.role === "staff_design" || u.role === "spv_design").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit" disabled={!name.trim()}>Simpan aset</Button>
        </div>
      </form>
    </Sheet>
  );
}
