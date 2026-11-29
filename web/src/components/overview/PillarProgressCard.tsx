"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardHeader, PillarIcon, ProgressBar, TONE } from "@/components/ui/primitives";
import { InfoTip } from "@/components/ui/InfoTip";
import { pct } from "@/lib/format";
import type { Pillar } from "@/lib/types";

export interface PillarRow {
  pillar: Pillar;
  progress: number;
  count: number;
  late: number;
}

export function PillarProgressCard({ rows, target }: { rows: PillarRow[]; target: number }) {
  return (
    <Card className="p-5">
      <CardHeader
        title="Progres per Pilar"
        subtitle={<>Bar = aktual · garis hitam = target hari ini ({pct(target)})</>}
        action={
          <InfoTip title="Acuan progres pilar">
            Rata-rata progres item aktif di pilar tersebut. Bobot tahapan setiap pilar bisa diubah oleh Head of E&amp;P di Pengaturan.
          </InfoTip>
        }
      />
      <ul className="mt-4 grid gap-3.5">
        {rows.map(({ pillar, progress, count, late }) => (
          <li key={pillar.id}>
            <Link href={`/tracker?pillar=${pillar.id}`} className="group flex items-center gap-3 rounded-xl p-1 -m-1 transition hover:bg-sunken">
              <PillarIcon icon={pillar.icon} color={pillar.color} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{pillar.name}</p>
                  <p className="text-sm font-bold num">{pct(progress)}</p>
                </div>
                <ProgressBar value={progress} target={target} tone={TONE[pillar.color].bar} className="mt-1.5" label={`Progres ${pillar.name}`} />
                <p className="mt-1 text-[11px] text-muted">
                  {count} item{late ? <> · <span className="font-semibold text-bad">{late} terlambat</span></> : null}
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
