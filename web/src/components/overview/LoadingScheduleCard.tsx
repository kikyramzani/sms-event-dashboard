"use client";

import Link from "next/link";
import { CheckCircle2, Truck } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/primitives";
import { daysBetween, parseDate } from "@/lib/calc";
import { longDate } from "@/lib/format";
import type { LoadingGroup } from "@/lib/derive";

const COLUMN_TONES = ["bg-blue-soft/60", "bg-violet-soft/60", "bg-orange-soft/60", "bg-green-soft/60", "bg-teal-soft/60", "bg-rose-soft/60"];

/** Kanban-style schedule of loading-in / delivery batches, always at the bottom of Overview. */
export function LoadingScheduleCard({ groups, today }: { groups: LoadingGroup[]; today: Date }) {
  const total = groups.reduce((s, g) => s + g.entries.length, 0);
  const done = groups.reduce((s, g) => s + g.entries.filter((e) => e.actualDate).length, 0);
  return (
    <Card className="p-5">
      <CardHeader
        title={<span className="flex items-center gap-2"><Truck className="size-[18px] text-brand" />Jadwal Loading &amp; Delivery</span>}
        subtitle={`${done} dari ${total} item terjadwal sudah aktual · dikelompokkan per tanggal rencana`}
      />
      <div className="scroll-x no-scrollbar -mx-5 mt-4 px-5">
        <ol className="flex gap-3 pb-1">
          {groups.map((g, i) => {
            const d = daysBetween(today, parseDate(g.date));
            const pillars = [...new Set(g.entries.map((e) => e.pillarName))].join(", ");
            return (
              <li key={g.date} className={`w-[260px] shrink-0 rounded-2xl p-3 ${COLUMN_TONES[i % COLUMN_TONES.length]}`}>
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <p className="text-sm font-bold">{longDate(g.date)}</p>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-ink-2 num">{d > 0 ? `${d} hari lagi` : d === 0 ? "hari ini" : `${Math.abs(d)} hari lalu`}</span>
                </div>
                <p className="mt-0.5 truncate px-1 text-[11px] text-muted">Batch {i + 1} · {pillars}</p>
                <ul className="mt-2.5 grid gap-2">
                  {g.entries.map((e) => (
                    <li key={e.itemId}>
                      <Link href={`/tracker?item=${e.itemId}`} className="flex items-center gap-2.5 rounded-xl bg-surface px-3 py-2.5 shadow-[0_1px_2px_rgb(16_27_61/0.05)] transition hover:-translate-y-px hover:shadow-[var(--shadow-card)]">
                        {e.actualDate ? <CheckCircle2 className="size-5 shrink-0 text-ok" /> : <span className="size-5 shrink-0 rounded-full border-2 border-dashed border-line-2" aria-hidden="true" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold">{e.itemName}</span>
                          <span className="block text-[11px] text-muted">{e.stageName} · {e.actualDate ? `aktual ${longDate(e.actualDate)}` : "belum loading"}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}
