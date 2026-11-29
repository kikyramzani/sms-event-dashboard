"use client";

import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/primitives";
import { Donut } from "@/components/ui/Donut";
import { STATUS_META, STATUS_ORDER } from "@/components/ui/StatusBadge";
import type { ItemStatus } from "@/lib/types";

const COLORS: Record<ItemStatus, string> = {
  done: "var(--color-ok)",
  in_progress: "var(--color-brand)",
  waiting: "var(--color-gold)",
  blocked: "var(--color-bad)",
  not_started: "var(--color-line-2)",
};

export function StatusDonutCard({ counts, total }: { counts: Record<ItemStatus, number>; total: number }) {
  const order: ItemStatus[] = ["done", "in_progress", "waiting", "blocked", "not_started"];
  return (
    <Card className="p-5">
      <CardHeader title="Status Item" subtitle="Semua item aktif" />
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
        <Donut
          segments={order.map((s) => ({ value: counts[s], color: COLORS[s], label: STATUS_META[s].label }))}
          center={
            <span>
              <span className="block text-3xl font-extrabold num">{total}</span>
              <span className="text-xs text-muted">Total item</span>
            </span>
          }
        />
        <ul className="grid w-full flex-1 gap-2">
          {STATUS_ORDER.map((s) => (
            <li key={s}>
              <Link href={`/tracker?status=${s}`} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm hover:bg-sunken">
                <span className="size-2.5 rounded-full" style={{ background: COLORS[s] }} aria-hidden="true" />
                <span className="flex-1 text-ink-2">{STATUS_META[s].label}</span>
                <span className="font-bold num">{counts[s]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
