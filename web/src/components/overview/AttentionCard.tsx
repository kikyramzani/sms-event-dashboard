"use client";

import Link from "next/link";
import clsx from "clsx";
import { AlertTriangle, Ban, CircleDollarSign, Clock, Palette, RefreshCw, ThumbsUp } from "lucide-react";
import { Card, CardHeader, EmptyState } from "@/components/ui/primitives";
import type { Attention, AttentionKind } from "@/lib/derive";

const ICON: Record<AttentionKind, typeof Clock> = {
  late: Clock, budget: CircleDollarSign, blocked: Ban, waiting: ThumbsUp, approval: Palette, revisi: RefreshCw, deadline: AlertTriangle,
};
const LABEL: Record<AttentionKind, string> = {
  late: "Terlambat", budget: "Anggaran", blocked: "Blocked", waiting: "Approval", approval: "Approval", revisi: "Revisi", deadline: "Tenggat",
};

export function AttentionCard({ list }: { list: Attention[] }) {
  const shown = list.slice(0, 7);
  return (
    <Card className="p-5" id="perhatian">
      <CardHeader
        title={<span className="flex items-center gap-2">Perlu Perhatian <span className="rounded-full bg-bad-soft px-2 py-0.5 text-[11px] font-bold text-bad num">{list.length}</span></span>}
        subtitle="Urut dari yang paling mendesak"
        action={<Link href="/tracker?late=1" className="text-xs font-semibold text-brand hover:underline">Semua yang terlambat</Link>}
      />
      {shown.length === 0 ? (
        <div className="mt-4"><EmptyState title="Semua aman" hint="Tidak ada item terlambat, blocked, atau menunggu approval Anda." /></div>
      ) : (
        <ul className="mt-3 grid gap-1">
          {shown.map((a) => {
            const Icon = ICON[a.kind];
            const href = a.target === "item" ? `/tracker?item=${a.targetId}` : `/design?asset=${a.targetId}`;
            return (
              <li key={a.id}>
                <Link href={href} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-sunken">
                  <span className={clsx("grid size-9 shrink-0 place-items-center rounded-xl", a.severity === "bad" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn")}>
                    <Icon className="size-[17px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{a.title}</span>
                    <span className="block truncate text-xs text-muted">{a.detail}</span>
                  </span>
                  <span className={clsx("hidden rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline", a.severity === "bad" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn")}>
                    {LABEL[a.kind]}
                  </span>
                </Link>
              </li>
            );
          })}
          {list.length > shown.length ? <li className="pt-1 text-center text-xs text-muted">+{list.length - shown.length} lainnya di Tracker</li> : null}
        </ul>
      )}
    </Card>
  );
}
