"use client";

import { Lock } from "lucide-react";
import { Avatar, Card, CardHeader } from "@/components/ui/primitives";
import { Field, Input, Textarea, parseNumber } from "@/components/ui/Field";
import { PillarSettings } from "@/components/settings/PillarSettings";
import { TargetSettings } from "@/components/settings/TargetSettings";
import { EventLifecycleCard } from "@/components/settings/EventLifecycleCard";
import { useCurrentUser, useToday, useEventScope } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { can, ROLE_LABEL } from "@/lib/permissions";
import { daysBetween, parseDate } from "@/lib/calc";

export default function SettingsPage() {
  const user = useCurrentUser();
  const today = useToday();
  const { event } = useEventScope();
  const users = useStore((s) => s.users);
  const updateEvent = useStore((s) => s.updateEvent);
  const disabled = !can(user?.role, "settings.edit");
  const daysToGo = daysBetween(today, parseDate(event.startDate));

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Pengaturan</h1>
        <p className="mt-1 text-sm text-muted">Semua acuan persentase ada di sini. Perubahan langsung berlaku di Overview, Tracker, dan Laporan.</p>
      </div>
      {disabled ? (
        <p className="flex items-center gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold text-warn"><Lock className="size-4" /> Hanya Head of Event &amp; Promotion yang bisa mengubah pengaturan.</p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2 xl:items-start">
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          <Card className="p-5">
            <CardHeader title="Info event" subtitle="Dipakai di header, hitung mundur, dan laporan" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Nama event"><Input defaultValue={event.name} key={event.name} disabled={disabled} onBlur={(e) => e.target.value.trim() && updateEvent({ name: e.target.value.trim() })} /></Field>
              <Field label="Tema / program"><Input defaultValue={event.theme} key={event.theme} disabled={disabled} onBlur={(e) => updateEvent({ theme: e.target.value })} /></Field>
              <Field label="Tanggal mulai"><Input type="date" value={event.startDate} disabled={disabled} onChange={(e) => e.target.value && updateEvent({ startDate: e.target.value })} /></Field>
              <Field label="Tanggal selesai"><Input type="date" value={event.endDate} disabled={disabled} onChange={(e) => e.target.value && updateEvent({ endDate: e.target.value })} /></Field>
              <Field label="Lokasi" className="sm:col-span-2"><Input defaultValue={event.location} key={event.location} disabled={disabled} onBlur={(e) => updateEvent({ location: e.target.value })} /></Field>
              <Field label="Target pendapatan (Rp)"><Input inputMode="numeric" defaultValue={event.revenueBudget.toLocaleString("id-ID")} key={event.revenueBudget} disabled={disabled} className="num" onBlur={(e) => updateEvent({ revenueBudget: parseNumber(e.target.value) })} /></Field>
              <Field label="Realisasi pendapatan (Rp)"><Input inputMode="numeric" defaultValue={event.revenueActual.toLocaleString("id-ID")} key={`r${event.revenueActual}`} disabled={disabled} className="num" onBlur={(e) => updateEvent({ revenueActual: parseNumber(e.target.value) })} /></Field>
              <Field label="Deskripsi" className="sm:col-span-2"><Textarea defaultValue={event.description} key={event.description} disabled={disabled} onBlur={(e) => updateEvent({ description: e.target.value })} /></Field>
            </div>
          </Card>
          <TargetSettings disabled={disabled} daysToGo={daysToGo} />
          {can(user?.role, "event.archive") ? <EventLifecycleCard /> : null}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          <PillarSettings disabled={disabled} />
          <Card className="p-5">
            <CardHeader title="Tim & peran" subtitle="Atasan dan Finance tidak perlu akun: bagikan link Laporan." />
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {users.map((u) => (
                <li key={u.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                  <Avatar name={u.name} size={32} />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{u.name}</span><span className="block truncate text-[11px] text-muted">{ROLE_LABEL[u.role]}</span></span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
