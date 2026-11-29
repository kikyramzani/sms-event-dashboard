"use client";

import { useState } from "react";
import clsx from "clsx";
import { Ban, CheckCheck, EyeOff, Eye, Send, Trash2, XCircle } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button, PillarIcon, ProgressBar, TONE } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Input } from "@/components/ui/Field";
import { Discussion } from "@/components/shared/Discussion";
import { useCurrentUser, useItemViews, useToday } from "@/hooks/useAppData";
import { can, canEditItem } from "@/lib/permissions";
import { pct } from "@/lib/format";
import { useStore } from "@/lib/store";
import { StagesTab } from "./StagesTab";
import { DetailTab } from "./DetailTab";

type Tab = "tahapan" | "detail" | "diskusi";

export function ItemSheet({ itemId, onClose }: { itemId?: string; onClose: () => void }) {
  const views = useItemViews();
  const user = useCurrentUser();
  const today = useToday();
  const users = useStore((s) => s.users);
  const comments = useStore((s) => s.comments);
  const setManualStatus = useStore((s) => s.setManualStatus);
  const setArchived = useStore((s) => s.setArchived);
  const deleteItem = useStore((s) => s.deleteItem);
  const [tab, setTab] = useState<Tab>("tahapan");
  const [blockMode, setBlockMode] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const v = views.find((x) => x.item.id === itemId);
  if (!v || !v.pillar) return null;
  const { item, pillar } = v;

  const canEdit = canEditItem(user?.role, user?.id, item.picId);
  const canManage = can(user?.role, "item.manage");
  const canApprove = can(user?.role, "item.approve");
  const commentCount = comments.filter((c) => c.targetId === item.id).length;

  const close = () => {
    setTab("tahapan");
    setBlockMode(false);
    setConfirmDelete(false);
    onClose();
  };

  const footer = (
    <div className="grid gap-2">
      {blockMode ? (
        <div className="flex gap-2">
          <Input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Alasan blocked (wajib)" aria-label="Alasan blocked" />
          <Button variant="danger" disabled={!reason.trim()} onClick={() => { setManualStatus(item.id, "blocked", reason.trim()); setBlockMode(false); setReason(""); }}>Simpan</Button>
          <Button variant="ghost" onClick={() => setBlockMode(false)}>Batal</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {canEdit && item.manualStatus === "none" && v.status !== "done" ? (
            <Button variant="primary" onClick={() => setManualStatus(item.id, "waiting")}><Send className="size-4" /> Ajukan approval</Button>
          ) : null}
          {canApprove && item.manualStatus === "waiting" ? (
            <Button variant="success" onClick={() => setManualStatus(item.id, "none")}><CheckCheck className="size-4" /> Setujui</Button>
          ) : null}
          {canEdit && item.manualStatus !== "blocked" && v.status !== "done" ? (
            <Button variant="secondary" onClick={() => setBlockMode(true)}><Ban className="size-4" /> Blocked</Button>
          ) : null}
          {canEdit && item.manualStatus !== "none" ? (
            <Button variant="ghost" onClick={() => setManualStatus(item.id, "none")}><XCircle className="size-4" /> Hapus status</Button>
          ) : null}
          {canManage ? (
            <span className="ml-auto flex gap-2">
              <Button variant="ghost" onClick={() => setArchived(item.id, !item.archived)} title="Item tersembunyi tidak dihitung di progres dan anggaran">
                {item.archived ? <><Eye className="size-4" /> Tampilkan</> : <><EyeOff className="size-4" /> Sembunyikan</>}
              </Button>
              <Button variant="danger" onClick={() => { if (!confirmDelete) return setConfirmDelete(true); deleteItem(item.id); close(); }}>
                <Trash2 className="size-4" /> {confirmDelete ? "Yakin hapus?" : "Hapus"}
              </Button>
            </span>
          ) : null}
        </div>
      )}
    </div>
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "tahapan", label: "Tahapan" },
    { id: "detail", label: "Detail & Anggaran" },
    { id: "diskusi", label: `Diskusi${commentCount ? ` (${commentCount})` : ""}` },
  ];

  return (
    <Sheet open={Boolean(itemId)} onClose={close} wide footer={canEdit || canManage || canApprove ? footer : undefined}
      title={<span className="flex items-center gap-3"><PillarIcon icon={pillar.icon} color={pillar.color} /><span>{item.name}</span></span>}
      subtitle={
        <span className="grid gap-2">
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={v.status} late={v.overdue.length > 0} />
            <span>{pillar.name} · {item.subProgram} · PIC {v.pic?.name ?? "–"}</span>
          </span>
          {item.manualStatus === "blocked" && item.blockedReason ? <span className="font-semibold text-bad">Blocked: {item.blockedReason}</span> : null}
          <span className="flex items-center gap-2">
            <ProgressBar value={v.progress} tone={TONE[pillar.color].bar} className="flex-1" label="Progres item" />
            <b className="text-ink num">{pct(v.progress)}</b>
          </span>
          {!canEdit ? <span className="text-[11px]">Anda hanya bisa melihat item ini{user?.role !== "head_mkt" ? " dan berkomentar" : ""}.</span> : null}
        </span>
      }
    >
      <div className="sticky -top-4 z-10 -mx-5 -mt-4 mb-4 border-b border-line bg-surface px-5 pt-2">
        <div className="flex gap-1" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={clsx("-mb-px border-b-2 px-3 py-2.5 text-sm font-semibold transition", tab === t.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink")}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === "tahapan" ? <StagesTab item={item} pillar={pillar} today={today} canEdit={canEdit} canPlan={canManage} users={users} /> : null}
      {tab === "detail" ? <DetailTab item={item} canEdit={canEdit} canManage={canManage} canBudget={canEdit && can(user?.role, "budget.edit")} /> : null}
      {tab === "diskusi" ? <Discussion targetId={item.id} canComment={Boolean(user)} /> : null}
    </Sheet>
  );
}
