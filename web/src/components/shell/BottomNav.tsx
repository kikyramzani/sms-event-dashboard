"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { MoreHorizontal } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { useCurrentUser } from "@/hooks/useAppData";
import { can } from "@/lib/permissions";
import { NAV } from "./nav";

export function BottomNav() {
  const pathname = usePathname();
  const user = useCurrentUser();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = NAV.filter((n) => n.mobile);
  const more = NAV.filter((n) => !n.mobile && (!n.requires || can(user?.role, n.requires)));
  const moreActive = more.some((n) => pathname.startsWith(n.href));

  return (
    <>
      <nav
        aria-label="Navigasi utama"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-2 pt-1.5 backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {primary.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={clsx("flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-semibold", active ? "text-brand" : "text-muted")}>
                  <span className={clsx("grid h-7 w-12 place-items-center rounded-full transition", active && "bg-brand-soft")}>
                    <Icon className="size-[19px]" />
                  </span>
                  {label === "Papan Design" ? "Design" : label}
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => setMoreOpen(true)}
              className={clsx("flex w-full flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-semibold", moreActive ? "text-brand" : "text-muted")}>
              <span className={clsx("grid h-7 w-12 place-items-center rounded-full", moreActive && "bg-brand-soft")}>
                <MoreHorizontal className="size-[19px]" />
              </span>
              Lainnya
            </button>
          </li>
        </ul>
      </nav>
      <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title="Menu lainnya">
        <ul className="grid gap-2">
          {more.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} onClick={() => setMoreOpen(false)} className="flex h-12 items-center gap-3 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-sunken">
                <Icon className="size-5 text-brand" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
