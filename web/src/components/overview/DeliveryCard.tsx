"use client";

import { Card, CardHeader, ProgressBar } from "@/components/ui/primitives";
import { InfoTip } from "@/components/ui/InfoTip";
import { pct } from "@/lib/format";
import type { FunnelRow } from "@/lib/derive";

export function DeliveryCard({ rows }: { rows: FunnelRow[] }) {
  return (
    <Card className="p-5">
      <CardHeader
        title="Delivery Status"
        subtitle="Item yang sudah menyelesaikan tiap tahap pengadaan"
        action={
          <InfoTip title="Acuan Delivery Status">
            Pembilang = item dengan tanggal aktual di tahap itu. Penyebut = item yang punya jadwal (rencana atau aktual) di tahap itu.
            Loading/Delivery menggabungkan Loading, Delivery, Pasang/Tayang, Tampil, dan Program Berjalan.
          </InfoTip>
        }
      />
      <ol className="mt-4 grid gap-3">
        {rows.map((r, i) => {
          const ratio = r.total ? r.done / r.total : 0;
          return (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-ink-2"><span className="mr-1.5 text-xs font-bold text-muted num">{i + 1}.</span>{r.label}</span>
                <span className="font-bold num">{r.done} / {r.total} <span className="text-xs font-semibold text-muted">({pct(ratio)})</span></span>
              </div>
              <ProgressBar value={ratio} tone={ratio >= 1 ? "bg-ok" : "bg-brand"} className="mt-1.5" label={r.label} />
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
