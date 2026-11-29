"use client";

import { Card, CardHeader, Avatar, EmptyState } from "@/components/ui/primitives";
import { timeAgo } from "@/lib/format";
import type { Activity, User } from "@/lib/types";

export function ActivityCard({ activity, users }: { activity: Activity[]; users: User[] }) {
  const now = new Date();
  const list = activity.slice(0, 6);
  return (
    <Card className="p-5">
      <CardHeader title="Aktivitas Terbaru" subtitle="Siapa mengubah apa" />
      {list.length === 0 ? (
        <div className="mt-4"><EmptyState title="Belum ada aktivitas" /></div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {list.map((a) => {
            const u = users.find((x) => x.id === a.userId);
            return (
              <li key={a.id} className="flex items-start gap-3">
                <Avatar name={u?.name ?? "Sistem"} size={30} />
                <p className="min-w-0 flex-1 text-[13px] leading-snug text-ink-2">
                  <b className="text-ink">{u?.name.split(" ")[0] ?? "Sistem"}</b> {a.text}
                  <span className="block text-[11px] text-muted">{timeAgo(a.at, now)}</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
