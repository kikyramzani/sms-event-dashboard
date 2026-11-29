"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Card, CardHeader, TONE, Avatar } from "@/components/ui/primitives";
import { parseDate, toIso } from "@/lib/calc";
import type { AgendaEntry } from "@/lib/derive";
import type { User } from "@/lib/types";

const DAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function WeekCard({ entries, today, users }: { entries: AgendaEntry[]; today: Date; users: User[] }) {
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)),
    [today],
  );
  const [selected, setSelected] = useState<string>(toIso(today));
  const byDate = useMemo(() => {
    const m = new Map<string, AgendaEntry[]>();
    entries.forEach((e) => m.set(e.date, [...(m.get(e.date) ?? []), e]));
    return m;
  }, [entries]);
  const list = byDate.get(selected) ?? [];
  const userName = (id?: string) => users.find((u) => u.id === id)?.name;

  return (
    <Card className="p-5">
      <CardHeader title="7 Hari ke Depan" subtitle="Jadwal rencana yang belum selesai" action={<Link href="/tracker" className="text-xs font-semibold text-brand hover:underline">Lihat semua</Link>} />
      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {days.map((d) => {
          const iso = toIso(d);
          const count = byDate.get(iso)?.length ?? 0;
          const active = iso === selected;
          return (
            <button key={iso} type="button" onClick={() => setSelected(iso)} className="grid justify-items-center gap-1 rounded-xl py-1.5 hover:bg-sunken" aria-pressed={active}>
              <span className="text-[11px] text-muted">{DAY[d.getDay()]}</span>
              <span className={clsx("grid size-8 place-items-center rounded-full text-sm font-bold num", active ? "bg-brand text-white shadow-[0_6px_14px_-6px_rgb(47_91_234/0.9)]" : "text-ink")}>
                {d.getDate()}
              </span>
              <span className={clsx("size-1.5 rounded-full", count ? "bg-orange" : "bg-transparent")} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <ul className="mt-3 grid gap-2">
        {list.length === 0 ? (
          <li className="rounded-xl bg-sunken px-3 py-4 text-center text-xs text-muted">Tidak ada jadwal pada {parseDate(selected).getDate()}/{parseDate(selected).getMonth() + 1}.</li>
        ) : (
          list.slice(0, 4).map((e) => (
            <li key={`${e.itemId}_${e.stageName}`}>
              <Link href={`/tracker?item=${e.itemId}`} className="flex items-center gap-3 rounded-xl px-1 py-1 hover:bg-sunken">
                <span className={clsx("size-2.5 shrink-0 rounded-full", TONE[e.pillarColor ?? "blue"].dot)} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{e.stageName} · {e.itemName}</span>
                  <span className="block text-[11px] text-muted">{userName(e.picId) ?? "Tanpa PIC"}</span>
                </span>
                <Avatar name={userName(e.picId)} size={26} />
              </Link>
            </li>
          ))
        )}
        {list.length > 4 ? <li className="text-center text-[11px] text-muted">+{list.length - 4} jadwal lainnya</li> : null}
      </ul>
    </Card>
  );
}
