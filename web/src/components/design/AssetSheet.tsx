"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, ExternalLink, RotateCcw, Send, Upload } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button, Chip } from "@/components/ui/primitives";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Discussion } from "@/components/shared/Discussion";
import { useCurrentUser } from "@/hooks/useAppData";
import { can, DESIGN_STAGES } from "@/lib/permissions";
import { longDate, timeAgo } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { AssetGroup } from "@/lib/types";

const GROUPS: AssetGroup[] = ["Key Visual", "Outdoor", "Indoor", "Digital"];

export function AssetSheet({ assetId, onClose }: { assetId?: string; onClose: () => void }) {
  const user = useCurrentUser();
  const asset = useStore((s) => s.assets.find((a) => a.id === assetId));
  const users = useStore((s) => s.users);
  const uploadVersion = useStore((s) => s.uploadVersion);
  const moveAsset = useStore((s) => s.moveAsset);
  const updateAsset = useStore((s) => s.updateAsset);
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [feedback, setFeedback] = useState("");
  const [mode, setMode] = useState<"none" | "upload" | "revise">("none");
  if (!asset) return null;

  const role = user?.role;
  const canUpload = can(role, "design.upload") && ["brief", "draft", "revisi"].includes(asset.stage);
  const canSubmit = can(role, "design.upload") && asset.stage === "draft" && asset.versions.length > 0;
  const approver = (asset.stage === "spv" && can(role, "design.approveSpv")) || (asset.stage === "head" && can(role, "design.approveHead"));
  const canManage = can(role, "design.manage");
  const stageIdx = DESIGN_STAGES.findIndex((s) => s.id === asset.stage);
  const linkOk = !link.trim() || /^https?:\/\//i.test(link.trim());

  const reset = () => { setNote(""); setLink(""); setFeedback(""); setMode("none"); };
  const close = () => { reset(); onClose(); };

  const footer = mode === "upload" ? (
    <div className="grid gap-2">
      <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan versi, mis. 'Logo diperbesar 20%'" aria-label="Catatan versi" autoFocus />
      <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link file (Google Drive / Canva), opsional" aria-label="Link file" />
      {!linkOk ? <p className="text-xs font-semibold text-bad">Link harus diawali https://</p> : null}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={reset}>Batal</Button>
        <Button variant="primary" disabled={!linkOk} onClick={() => { uploadVersion(asset.id, note, link); reset(); }}><Upload className="size-4" /> Unggah v{asset.versions.length + 1}</Button>
      </div>
    </div>
  ) : mode === "revise" ? (
    <div className="grid gap-2">
      <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Apa yang perlu diperbaiki? (wajib)" aria-label="Catatan revisi" autoFocus />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={reset}>Batal</Button>
        <Button variant="danger" disabled={!feedback.trim()} onClick={() => { moveAsset(asset.id, "revisi", `Revisi v${asset.versions.length}: ${feedback.trim()}`); reset(); }}>Kirim revisi</Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-wrap gap-2">
      {canUpload ? <Button variant={asset.stage === "revisi" ? "primary" : "secondary"} onClick={() => setMode("upload")}><Upload className="size-4" /> Unggah versi baru</Button> : null}
      {canSubmit ? <Button variant="primary" onClick={() => moveAsset(asset.id, "spv")}><Send className="size-4" /> Ajukan ke SPV</Button> : null}
      {approver ? (
        <>
          <Button variant="success" onClick={() => moveAsset(asset.id, asset.stage === "spv" ? "head" : "final")}>
            <Check className="size-4" /> {asset.stage === "spv" ? "Setujui, teruskan ke Head" : "Setujui final"}
          </Button>
          <Button variant="danger" onClick={() => setMode("revise")}><RotateCcw className="size-4" /> Minta revisi</Button>
        </>
      ) : null}
      {!canUpload && !canSubmit && !approver ? <p className="py-2 text-xs text-muted">Tidak ada aksi untuk peran Anda di tahap ini.</p> : null}
    </div>
  );

  return (
    <Sheet open={Boolean(assetId)} onClose={close} wide footer={footer} title={asset.name}
      subtitle={<span className="flex flex-wrap items-center gap-2"><Chip tone="info">{DESIGN_STAGES[stageIdx]?.label}</Chip>{asset.group} · {asset.size} · {asset.qty} pcs · revisi {asset.revisions}×</span>}>
      <ol className="mb-5 grid grid-cols-6 gap-1" aria-label="Alur persetujuan">
        {DESIGN_STAGES.map((s, i) => (
          <li key={s.id} className="grid gap-1 text-center">
            <span className={clsx("h-1.5 rounded-full", i < stageIdx ? "bg-ok" : i === stageIdx ? "bg-brand" : "bg-sunken")} />
            <span className={clsx("text-[10px] font-semibold", i === stageIdx ? "text-brand" : "text-muted")}>{s.short}</span>
          </li>
        ))}
      </ol>

      <section className="grid gap-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-muted">Riwayat versi</h3>
        {asset.versions.length === 0 ? <p className="rounded-xl bg-sunken px-3 py-3 text-xs text-muted">Belum ada versi. Mulai dari brief, lalu unggah versi pertama.</p> : (
          <ul className="grid gap-2">
            {[...asset.versions].reverse().map((v) => (
              <li key={v.v} className="flex items-start gap-3 rounded-xl border border-line px-3 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">v{v.v}</span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-semibold">{v.note}</span>
                  <span className="block text-[11px] text-muted">{users.find((u) => u.id === v.by)?.name ?? "–"} · {timeAgo(v.at, new Date())}</span>
                </span>
                {v.link ? <a href={v.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">Buka <ExternalLink className="size-3" /></a> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 grid gap-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-muted">Detail aset</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nama"><Input defaultValue={asset.name} key={asset.name} disabled={!canManage} onBlur={(e) => e.target.value.trim() && updateAsset(asset.id, { name: e.target.value.trim() })} /></Field>
          <Field label="Kelompok">
            <Select value={asset.group} disabled={!canManage} onChange={(e) => updateAsset(asset.id, { group: e.target.value as AssetGroup })}>
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </Select>
          </Field>
          <Field label="Ukuran"><Input defaultValue={asset.size} key={asset.size} disabled={!canManage} onBlur={(e) => updateAsset(asset.id, { size: e.target.value })} /></Field>
          <Field label="Qty"><Input type="number" min={0} defaultValue={asset.qty} key={asset.qty} disabled={!canManage} onBlur={(e) => updateAsset(asset.id, { qty: Number(e.target.value) || 0 })} /></Field>
          <Field label="Lokasi"><Input defaultValue={asset.location} key={asset.location} disabled={!canManage} onBlur={(e) => updateAsset(asset.id, { location: e.target.value })} /></Field>
          <Field label="Tenggat" hint={asset.deadline ? longDate(asset.deadline) : undefined}>
            <Input type="date" value={asset.deadline ?? ""} disabled={!canManage} onChange={(e) => updateAsset(asset.id, { deadline: e.target.value || undefined })} />
          </Field>
          <Field label="PIC design" className="col-span-2">
            <Select value={asset.picId ?? ""} disabled={!canManage} onChange={(e) => updateAsset(asset.id, { picId: e.target.value || undefined })}>
              <option value="">Tanpa PIC</option>
              {users.filter((u) => u.role === "staff_design" || u.role === "spv_design").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
        </div>
        {canManage ? (
          <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => { updateAsset(asset.id, { archived: !asset.archived }); close(); }}>
            {asset.archived ? "Tampilkan lagi" : "Sembunyikan aset ini"}
          </Button>
        ) : null}
      </section>

      <section className="mt-6 grid gap-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-muted">Feedback &amp; diskusi</h3>
        <Discussion targetId={asset.id} canComment={Boolean(user)} />
      </section>
    </Sheet>
  );
}
