"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ChevronDown, Download, TrendingDown, TrendingUp } from "lucide-react";
import { Button, Card, PillarIcon, ProgressBar } from "@/components/ui/primitives";
import { InfoTip } from "@/components/ui/InfoTip";
import { budgetLevel, itemBudgetRatio, summarizeBudget } from "@/lib/calc";
import { budgetCsv, downloadText } from "@/lib/export";
import { pct, rupiah, rupiahShort } from "@/lib/format";
import { useEventScope } from "@/hooks/useAppData";

function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: string }) {
  return (
    <Card className="p-4 sm:p-5">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={clsx("mt-1 text-xl font-extrabold tracking-tight num sm:text-2xl", tone)}>{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
    </Card>
  );
}

export default function BudgetPage() {
  const { items, pillars, settings, event } = useEventScope();
  const [open, setOpen] = useState<string | null>(null);

  const total = useMemo(() => summarizeBudget(items, settings), [items, settings]);
  const rows = useMemo(
    () => pillars.filter((p) => !p.archived).map((p) => {
      const own = items.filter((i) => i.pillarId === p.id && !i.archived);
      return { pillar: p, items: own, summary: summarizeBudget(own, settings) };
    }),
    [pillars, items, settings],
  );
  const net = event.revenueBudget - total.amount;
  const overItems = items.filter((i) => !i.archived && itemBudgetRatio(i) > 1);

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Anggaran</h1>
          <p className="mt-1 text-sm text-muted">Rem anggaran: kuning saat pemakaian ≥ {Math.round(settings.warnAt * 100)}%, merah saat melebihi.</p>
        </div>
        <Button onClick={() => downloadText(`anggaran-${event.name.toLowerCase().replace(/\s+/g, "-")}.csv`, budgetCsv({ items, pillars }))}>
          <Download className="size-4" /> Ekspor CSV untuk Finance
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <Stat label="Anggaran biaya" value={rupiahShort(total.amount)} hint={rupiah(total.amount)} />
        <Stat label="Terikat (PO / kontrak)" value={rupiahShort(total.committed)} />
        <Stat label="Realisasi" value={rupiahShort(total.actual)} />
        <Stat label="Sisa dana" value={rupiahShort(total.remaining)} hint={`${pct(total.ratio)} terpakai`} tone={total.level === "over" ? "text-bad" : total.level === "warn" ? "text-warn" : "text-ok"} />
        <Card className="col-span-2 p-4 sm:p-5 xl:col-span-1">
          <div className="flex items-center justify-between"><p className="text-xs font-semibold text-muted">Pendapatan booth</p>
            <InfoTip title="Pendapatan & net">Pendapatan pameran booth dari sheet Budget: CNY Rp165 jt + Ramadan Rp270 jt. Net = pendapatan − anggaran biaya.</InfoTip></div>
          <p className="mt-1 text-xl font-extrabold num sm:text-2xl">{rupiahShort(event.revenueBudget)}</p>
          <p className={clsx("mt-0.5 inline-flex items-center gap-1 text-xs font-semibold", net >= 0 ? "text-ok" : "text-bad")}>
            {net >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />} Net {rupiahShort(net)}
          </p>
        </Card>
      </div>

      {overItems.length > 0 ? (
        <div className="rounded-2xl border border-bad/20 bg-bad-soft px-4 py-3 text-sm text-bad">
          <b>{overItems.length} item melebihi anggaran:</b>{" "}
          {overItems.map((i, idx) => (
            <span key={i.id}>{idx ? ", " : ""}<Link href={`/tracker?item=${i.id}`} className="font-semibold underline">{i.name}</Link> ({pct(itemBudgetRatio(i))})</span>
          ))}
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <ul>
          {rows.map(({ pillar, items: own, summary }) => {
            const expanded = open === pillar.id;
            return (
              <li key={pillar.id} className="border-b border-line last:border-0">
                <button type="button" onClick={() => setOpen(expanded ? null : pillar.id)} aria-expanded={expanded}
                  className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-4 text-left hover:bg-sunken sm:grid-cols-[auto_1.2fr_1fr_auto] sm:px-5">
                  <PillarIcon icon={pillar.icon} color={pillar.color} />
                  <span className="min-w-0">
                    <span className="block font-bold">{pillar.name}</span>
                    <span className="block text-xs text-muted">{own.length} item · terpakai {rupiahShort(summary.used)} dari {rupiahShort(summary.amount)}</span>
                  </span>
                  <span className="col-span-3 row-start-2 flex items-center gap-2 sm:col-span-1 sm:row-start-auto">
                    <ProgressBar value={Math.min(1, summary.ratio)} tone={summary.level === "over" ? "bg-bad" : summary.level === "warn" ? "bg-gold" : "bg-ok"} className="flex-1" label={`Pemakaian ${pillar.name}`} />
                    <span className="w-11 text-right text-xs font-bold num">{pct(summary.ratio)}</span>
                  </span>
                  <ChevronDown className={clsx("size-5 text-muted transition", expanded && "rotate-180")} />
                </button>
                {expanded ? (
                  <div className="scroll-x border-t border-line bg-sunken/50">
                    <table className="w-full min-w-[720px] text-sm">
                      <thead>
                        <tr className="text-left text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
                          <th className="px-5 py-2.5">Item</th><th className="px-3 py-2.5 text-right">Qty</th><th className="px-3 py-2.5 text-right">Anggaran</th>
                          <th className="px-3 py-2.5 text-right">Terikat</th><th className="px-3 py-2.5 text-right">Realisasi</th><th className="px-3 py-2.5 text-right">Sisa</th><th className="px-3 py-2.5">Bayar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {own.map((i) => {
                          const used = Math.max(i.budget.committed, i.budget.actual);
                          const lvl = budgetLevel(itemBudgetRatio(i), i.budget.amount, settings.warnAt);
                          return (
                            <tr key={i.id} className="border-t border-line/70">
                              <td className="px-5 py-2.5"><Link href={`/tracker?item=${i.id}`} className="font-semibold hover:text-brand">{i.name}</Link></td>
                              <td className="px-3 py-2.5 text-right text-ink-2 num">{i.budget.qty} {i.budget.unit}</td>
                              <td className="px-3 py-2.5 text-right num">{rupiah(i.budget.amount)}</td>
                              <td className="px-3 py-2.5 text-right text-ink-2 num">{i.budget.committed ? rupiah(i.budget.committed) : "–"}</td>
                              <td className="px-3 py-2.5 text-right text-ink-2 num">{i.budget.actual ? rupiah(i.budget.actual) : "–"}</td>
                              <td className={clsx("px-3 py-2.5 text-right font-semibold num", lvl === "over" ? "text-bad" : lvl === "warn" ? "text-warn" : "")}>{rupiah(i.budget.amount - used)}</td>
                              <td className="px-3 py-2.5 text-xs capitalize text-ink-2">{i.budget.payment}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
