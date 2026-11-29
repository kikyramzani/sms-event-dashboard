"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { useActiveEventId, useStoreHydration, useToday } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { scopeFor } from "@/lib/events";
import { buildReport, whatsappText } from "@/lib/report";
import { budgetCsv, downloadText } from "@/lib/export";
import { longDate, pct, rupiah, rupiahShort } from "@/lib/format";
import { loadingSchedule, buildItemViews } from "@/lib/derive";
import { useShallow } from "zustand/react/shallow";

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ReportView />
    </Suspense>
  );
}

/** Read-only report for atasan & Finance. No login needed. `?event=<id>` picks the event. */
function ReportView() {
  const hydrated = useStoreHydration();
  const today = useToday();
  const requested = useSearchParams().get("event");
  const activeId = useActiveEventId();
  const loggedIn = useStore((s) => Boolean(s.currentUserId));
  const raw = useStore(useShallow((s) => ({ events: s.events, items: s.items, assets: s.assets, users: s.users })));
  const [copied, setCopied] = useState(false);

  const eventId = requested && raw.events.some((e) => e.id === requested) ? requested : activeId;
  const data = useMemo(() => (eventId ? scopeFor(raw, eventId) : undefined), [raw, eventId]);
  const r = useMemo(() => (data ? buildReport(data, today) : undefined), [data, today]);
  const loading = useMemo(() => (data ? loadingSchedule(buildItemViews(data, today)).slice(0, 4) : []), [data, today]);

  if (!hydrated) return <div className="min-h-dvh" />;
  if (!data || !r) {
    return <main className="grid min-h-dvh place-items-center px-4 text-center text-sm text-muted">Event tidak ditemukan. Minta link laporan terbaru ke tim Event &amp; Promotion.</main>;
  }

  const gap = Math.round((r.readiness - r.target) * 100);
  const copyWa = async () => {
    const link = typeof window !== "undefined" ? `${window.location.origin}/report?event=${data.eventId}` : undefined;
    const text = whatsappText(data, r, today, link);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin teks berikut:", text);
    }
  };

  return (
    <main className="mx-auto grid max-w-4xl grid-cols-1 gap-5 px-4 pb-16 sm:px-6" style={{ paddingTop: "max(1.5rem, env(safe-area-inset-top))" }}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Logo compact />
        <div className="flex flex-wrap gap-2">
          {loggedIn ? <Link href="/overview" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold"><ArrowLeft className="size-3.5" /> Dashboard</Link> : null}
          <button type="button" onClick={copyWa} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1faa59] px-3 text-xs font-semibold text-white hover:brightness-110">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Tersalin" : "Salin ringkasan WA"}
          </button>
          <button type="button" onClick={() => downloadText("anggaran.csv", budgetCsv(data))} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold">
            <Download className="size-3.5" /> CSV Finance
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[#4b78ff] to-[#1c3bb8] p-6 text-white shadow-[0_24px_50px_-24px_rgb(47_91_234/0.8)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">Laporan Kesiapan · {longDate(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`)}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{data.event.name}</h1>
        <p className="mt-1 text-sm text-white/80">{data.event.theme} · {longDate(data.event.startDate)} – {longDate(data.event.endDate)} · {data.event.location}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { k: "Kesiapan", v: pct(r.readiness), s: `${gap >= 0 ? "+" : ""}${gap} poin vs target ${pct(r.target)}` },
            { k: "Hitung mundur", v: r.daysToGo > 0 ? `H-${r.daysToGo}` : "Berjalan", s: `mulai ${longDate(data.event.startDate)}` },
            { k: "Item selesai", v: `${r.counts.done}/${r.counts.total}`, s: `${r.counts.late} terlambat · ${r.counts.blocked} blocked` },
            { k: "Design final", v: `${r.designFinal}/${r.designTotal}`, s: "aset promo" },
          ].map((x) => (
            <div key={x.k}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/65">{x.k}</p>
              <p className="mt-1 text-3xl font-extrabold num">{x.v}</p>
              <p className="text-xs text-white/75">{x.s}</p>
            </div>
          ))}
        </div>
      </section>

      <Card className={clsx("p-5", r.decisions.length ? "border-bad/25" : "")}>
        <h2 className="text-base font-bold">Butuh keputusan</h2>
        {r.decisions.length === 0 ? <p className="mt-2 text-sm text-muted">Tidak ada item blocked atau melebihi anggaran.</p> : (
          <ul className="mt-3 grid gap-2">
            {r.decisions.map((d) => (
              <li key={d.title + d.detail} className="flex items-start gap-3 rounded-xl bg-bad-soft px-3 py-2.5 text-sm">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-bad" /><span><b>{d.title}</b> · {d.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-bold">Progres per pilar</h2>
          <ul className="mt-4 grid gap-3">
            {r.pillars.map((p) => (
              <li key={p.name}>
                <div className="flex justify-between text-sm"><span className="font-semibold">{p.name}</span><b className="num">{pct(p.progress)}</b></div>
                <ProgressBar value={p.progress} target={r.target} className="mt-1.5" label={p.name} />
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-bold">Ringkasan anggaran</h2>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-sunken p-3"><dt className="text-[11px] text-muted">Anggaran</dt><dd className="text-lg font-extrabold num">{rupiahShort(r.budget.amount)}</dd></div>
            <div className="rounded-xl bg-sunken p-3"><dt className="text-[11px] text-muted">Terpakai</dt><dd className="text-lg font-extrabold num">{rupiahShort(r.budget.used)}</dd></div>
            <div className="rounded-xl bg-sunken p-3"><dt className="text-[11px] text-muted">Sisa</dt><dd className={clsx("text-lg font-extrabold num", r.budget.remaining < 0 && "text-bad")}>{rupiahShort(r.budget.remaining)}</dd></div>
          </dl>
          <table className="mt-4 w-full text-sm">
            <tbody>
              {r.pillars.map((p) => (
                <tr key={p.name} className="border-t border-line">
                  <td className="py-2">{p.name}</td>
                  <td className="py-2 text-right text-ink-2 num">{rupiah(p.used)} / {rupiah(p.amount)}</td>
                </tr>
              ))}
              <tr className="border-t border-line font-semibold"><td className="py-2">Pendapatan booth (target)</td><td className="py-2 text-right num">{rupiah(data.event.revenueBudget)}</td></tr>
            </tbody>
          </table>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-base font-bold">Jadwal loading terdekat</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {loading.map((g) => (
            <li key={g.date} className="rounded-xl border border-line px-3 py-2.5">
              <p className="text-sm font-bold">{longDate(g.date)}</p>
              <p className="text-xs text-muted">{g.entries.map((e) => e.itemName).join(", ")}</p>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-center text-xs text-muted">Halaman baca-saja untuk atasan &amp; Finance · SMS Event Dashboard</p>
    </main>
  );
}
