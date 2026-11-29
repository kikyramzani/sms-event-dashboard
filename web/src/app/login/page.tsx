"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/primitives";
import { useStoreHydration, useEventScope } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { ROLE_LABEL } from "@/lib/permissions";
import type { RoleId } from "@/lib/types";

const ROLE_ORDER: RoleId[] = ["head_mkt", "head_ep", "section_head", "spv_design", "staff_event", "staff_design"];

export default function LoginPage() {
  const hydrated = useStoreHydration();
  const users = useStore((s) => s.users);
  const { event } = useEventScope();
  const login = useStore((s) => s.login);
  const router = useRouter();

  const choose = (id: string) => {
    login(id);
    router.replace("/overview");
  };

  return (
    <main className="relative min-h-dvh overflow-hidden px-4 py-10 sm:py-16" style={{ paddingTop: "max(2.5rem, env(safe-area-inset-top))" }}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 size-[480px] rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-32 size-[520px] rounded-full bg-gold/15 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <section className="grid gap-6">
          <Logo />
          <div className="grid gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{event.theme}</p>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl">
              Plan. Track.<br />Report. <span className="text-brand">Together.</span>
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-2">
              Satu tempat untuk tim Event &amp; Promotion memantau kesiapan item, persetujuan design, kendali anggaran, sampai laporan event.
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface/80 p-3.5 text-xs leading-relaxed text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0 text-brand" />
            <p>
              Mode demo: pilih nama untuk masuk sesuai peran. Data tersimpan di perangkat ini. Atasan dan Finance tidak perlu login, cukup buka link <b>Laporan</b>.
            </p>
          </div>
        </section>

        <section className="rounded-[26px] border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6" aria-labelledby="pick">
          <h2 id="pick" className="px-1 text-lg font-bold">Masuk sebagai</h2>
          {!hydrated ? (
            <div className="mt-4 h-72 animate-pulse rounded-2xl bg-sunken" />
          ) : (
            <div className="mt-3 grid gap-4">
              {ROLE_ORDER.map((role) => {
                const people = users.filter((u) => u.role === role);
                if (people.length === 0) return null;
                return (
                  <div key={role} className="grid gap-1.5">
                    <p className="px-1 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{ROLE_LABEL[role]}</p>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {people.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => choose(u.id)}
                          className="group flex items-center gap-3 rounded-2xl border border-line px-3 py-2.5 text-left transition hover:-translate-y-px hover:border-brand/40 hover:bg-brand-soft/50 hover:shadow-[var(--shadow-card)]"
                        >
                          <Avatar name={u.name} size={36} />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{u.name}</span>
                          <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
