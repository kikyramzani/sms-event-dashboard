"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button, Card, CardHeader } from "@/components/ui/primitives";
import { Field, Input } from "@/components/ui/Field";
import { targetAt } from "@/lib/calc";
import { useStore } from "@/lib/store";
import type { TargetPoint } from "@/lib/types";
import { useEventScope } from "@/hooks/useAppData";

/** Target curve: % readiness expected at H-n, drawn to scale. */
function CurveChart({ curve, today }: { curve: TargetPoint[]; today: number }) {
  const maxDays = Math.max(90, ...curve.map((p) => p.daysBefore));
  const W = 560, H = 180, L = 34, R = 10, T = 10, B = 26;
  const x = (d: number) => L + ((maxDays - d) / maxDays) * (W - L - R);
  const y = (pc: number) => T + (1 - pc / 100) * (H - T - B);
  const pts = Array.from({ length: 61 }, (_, i) => (maxDays * (60 - i)) / 60).map((d) => `${x(d)},${y(targetAt(curve, d) * 100)}`).join(" ");
  const todayVisible = today >= 0 && today <= maxDays;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Kurva target kesiapan">
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeDasharray={v ? "3 4" : undefined} />
          <text x={L - 6} y={y(v) + 3} textAnchor="end" fontSize="10" fill="var(--color-muted)">{v}%</text>
        </g>
      ))}
      {[maxDays, Math.round(maxDays / 2), 30, 14, 0].filter((d, i, a) => a.indexOf(d) === i).map((d) => (
        <text key={d} x={x(d)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--color-muted)">{d === 0 ? "Hari-H" : `H-${d}`}</text>
      ))}
      <polyline points={`${L},${y(0)} ${pts} ${x(0)},${y(0)}`} fill="var(--color-brand-soft)" stroke="none" />
      <polyline points={pts} fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinejoin="round" />
      {curve.map((p) => <circle key={p.daysBefore} cx={x(p.daysBefore)} cy={y(p.percent)} r="4" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="2" />)}
      {todayVisible ? (
        <g>
          <line x1={x(today)} x2={x(today)} y1={T} y2={H - B} stroke="var(--color-ink)" strokeWidth="1.5" />
          <text x={x(today) + 4} y={T + 10} fontSize="10" fontWeight="700" fill="var(--color-ink)">Hari ini · {Math.round(targetAt(curve, today) * 100)}%</text>
        </g>
      ) : null}
    </svg>
  );
}

export function TargetSettings({ disabled, daysToGo }: { disabled: boolean; daysToGo: number }) {
  const { settings } = useEventScope();
  const setTargetCurve = useStore((s) => s.setTargetCurve);
  const updateSettings = useStore((s) => s.updateSettings);
  const curve = [...settings.targetCurve].sort((a, b) => b.daysBefore - a.daysBefore);
  const setPoint = (i: number, patch: Partial<TargetPoint>) => setTargetCurve(curve.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  return (
    <Card className="p-5">
      <CardHeader title="Target kesiapan & peringatan" subtitle="Target naik mengikuti waktu. Garis hitam di Overview dan angka 'vs target' diambil dari kurva ini." />
      <div className="mt-4 rounded-2xl bg-sunken/60 p-3"><CurveChart curve={curve} today={daysToGo} /></div>
      <div className="mt-4 grid gap-2">
        {curve.map((p, i) => (
          <div key={`${p.daysBefore}_${i}`} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            <Field label={i === 0 ? "Hari sebelum acara (H-)" : ""}><Input type="number" min={0} defaultValue={p.daysBefore} key={`d${p.daysBefore}`} disabled={disabled} className="h-9 num" onBlur={(e) => setPoint(i, { daysBefore: Math.max(0, Number(e.target.value) || 0) })} /></Field>
            <Field label={i === 0 ? "Target kesiapan (%)" : ""}><Input type="number" min={0} max={100} defaultValue={p.percent} key={`p${p.percent}`} disabled={disabled} className="h-9 num" onBlur={(e) => setPoint(i, { percent: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></Field>
            <button type="button" disabled={disabled || curve.length <= 1} onClick={() => setTargetCurve(curve.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-bad-soft hover:text-bad disabled:opacity-30" aria-label="Hapus titik"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <Button size="sm" variant="ghost" className="justify-self-start" disabled={disabled} onClick={() => setTargetCurve([...curve, { daysBefore: 7, percent: 95 }])}><Plus className="size-3.5" /> Tambah titik target</Button>
      </div>
      <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
        <Field label="Peringatan anggaran (%)" hint="Kuning saat pemakaian mencapai angka ini">
          <Input type="number" min={1} max={100} defaultValue={Math.round(settings.warnAt * 100)} key={settings.warnAt} disabled={disabled} className="num"
            onBlur={(e) => updateSettings({ warnAt: Math.min(1, Math.max(0.01, (Number(e.target.value) || 80) / 100)) })} />
        </Field>
        <Field label="Tandai 'segera' (hari)" hint="Tahap dengan rencana dalam N hari ditandai kuning">
          <Input type="number" min={0} max={30} defaultValue={settings.dueSoonDays} key={settings.dueSoonDays} disabled={disabled} className="num"
            onBlur={(e) => updateSettings({ dueSoonDays: Math.max(0, Number(e.target.value) || 0) })} />
        </Field>
      </div>
    </Card>
  );
}
