"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { Button, Card, CardHeader } from "@/components/ui/primitives";
import { Input } from "@/components/ui/Field";
import { useActiveEventId } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";

/** Archive or delete the open event (Head of E&P only). Delete needs the event name typed. */
export function EventLifecycleCard() {
  const router = useRouter();
  const eventId = useActiveEventId();
  const ev = useStore((s) => s.events.find((e) => e.id === eventId));
  const itemCount = useStore((s) => s.items.filter((i) => i.eventId === eventId).length);
  const setEventArchived = useStore((s) => s.setEventArchived);
  const deleteEvent = useStore((s) => s.deleteEvent);
  const [confirm, setConfirm] = useState("");
  if (!ev) return null;
  const canDelete = confirm.trim() === ev.info.name;

  return (
    <Card className="border-bad/20 p-5">
      <CardHeader title="Kelola event ini" subtitle="Event yang diarsipkan disembunyikan dari pemilih event, tapi datanya tetap ada." />
      <div className="mt-4 grid gap-4">
        <Button className="justify-self-start" onClick={() => setEventArchived(ev.id, !ev.archived)}>
          {ev.archived ? <><ArchiveRestore className="size-4" /> Pulihkan dari arsip</> : <><Archive className="size-4" /> Arsipkan event</>}
        </Button>
        <div className="grid gap-2 rounded-2xl bg-bad-soft/60 p-3">
          <p className="text-xs text-bad">
            Hapus permanen <b>{ev.info.name}</b> beserta {itemCount} item, aset design, dan diskusinya. Ketik nama event untuk konfirmasi.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={ev.info.name} aria-label="Ketik nama event untuk konfirmasi" />
            <Button variant="danger" disabled={!canDelete} onClick={() => { deleteEvent(ev.id); setConfirm(""); router.push("/events"); }}>
              <Trash2 className="size-4" /> Hapus event
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
