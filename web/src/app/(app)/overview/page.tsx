"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CalendarDays, FileText } from "lucide-react";
import { useStore } from "@/lib/store";
import { useCurrentUser, useItemViews, useToday, useEventScope } from "@/hooks/useAppData";
import { daysBetween, overallProgress, parseDate, pillarProgress, summarizeBudget, targetAt } from "@/lib/calc";
import { agenda, attentionList, deliveryFunnel, loadingSchedule, statusCounts } from "@/lib/derive";
import { shortDate } from "@/lib/format";
import { KpiRow } from "@/components/overview/KpiRow";
import { PillarProgressCard } from "@/components/overview/PillarProgressCard";
import { StatusDonutCard } from "@/components/overview/StatusDonutCard";
import { WeekCard } from "@/components/overview/WeekCard";
import { AttentionCard } from "@/components/overview/AttentionCard";
import { BudgetChartCard } from "@/components/overview/BudgetChartCard";
import { DeliveryCard } from "@/components/overview/DeliveryCard";
import { ActivityCard } from "@/components/overview/ActivityCard";
import { LoadingScheduleCard } from "@/components/overview/LoadingScheduleCard";

function greeting(d: Date): string {
  const h = d.getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function OverviewPage() {
  const user = useCurrentUser();
  const today = useToday();
  const views = useItemViews();
  const { event, pillars, items, assets, settings } = useEventScope();
  const users = useStore((s) => s.users);
  const activity = useStore((s) => s.activity);

  const d = useMemo(() => {
    const daysToGo = daysBetween(today, parseDate(event.startDate));
    const active = pillars.filter((p) => !p.archived);
    return {
      daysToGo,
      readiness: overallProgress(pillars, items),
      target: targetAt(settings.targetCurve, daysToGo),
      budget: summarizeBudget(items, settings),
      counts: statusCounts(views),
      attention: attentionList(views, assets, user?.role, today),
      funnel: deliveryFunnel(views),
      week: agenda(views, today, 7),
      loading: loadingSchedule(views),
      pillarRows: active.map((p) => ({
        pillar: p,
        progress: pillarProgress(p, items),
        count: views.filter((v) => v.item.pillarId === p.id && !v.item.archived).length,
        late: views.filter((v) => v.item.pillarId === p.id && !v.item.archived && v.overdue.length > 0).length,
      })),
      budgetRows: active.map((p) => ({ pillar: p, summary: summarizeBudget(items.filter((i) => i.pillarId === p.id), settings) })),
    };
  }, [today, event.startDate, pillars, items, settings, views, assets, user?.role]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">
            {greeting(new Date())}, {user?.name.split(" ")[0]}!
          </h1>
          <p className="mt-1 text-sm text-muted">Ini ringkasan kesiapan <b className="text-ink-2">{event.name}</b> hari ini.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink-2">
            <CalendarDays className="size-4 text-brand" /> {shortDate(event.startDate)} – {shortDate(event.endDate)}
          </span>
          <Link href="/report" className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-6px_rgb(47_91_234/0.6)] hover:bg-brand-600">
            <FileText className="size-4" /> Laporan
          </Link>
        </div>
      </div>

      <KpiRow
        readiness={d.readiness}
        target={d.target}
        daysToGo={d.daysToGo}
        startDate={event.startDate}
        budget={d.budget}
        done={d.counts.done}
        total={d.counts.total}
        late={d.counts.late}
        blocked={d.counts.blocked}
      />

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1.1fr]">
        <PillarProgressCard rows={d.pillarRows} target={d.target} />
        <StatusDonutCard counts={d.counts} total={d.counts.total} />
        <div className="min-w-0 lg:col-span-2 xl:col-span-1">
          <WeekCard entries={d.week} today={today} users={users} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[1fr_1.2fr]">
        <AttentionCard list={d.attention} />
        <BudgetChartCard rows={d.budgetRows} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[1.4fr_1fr]">
        <DeliveryCard rows={d.funnel} />
        <ActivityCard activity={activity} users={users} />
      </div>

      <LoadingScheduleCard groups={d.loading} today={today} />
    </div>
  );
}
