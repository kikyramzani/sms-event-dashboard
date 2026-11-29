"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser, useStoreHydration } from "@/hooks/useAppData";
import { LogoMark } from "@/components/brand/Logo";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useStoreHydration();
  const user = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !user) router.replace("/login");
  }, [hydrated, user, router]);

  if (!hydrated || !user) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <LogoMark size={52} className="animate-pulse" />
      </div>
    );
  }

  return (
    <PwaProvider>
      <div className="min-h-dvh lg:pl-[248px]">
        <Sidebar />
        <div className="flex min-h-dvh min-w-0 flex-col">
          <Topbar />
          <main className="mx-auto w-full min-w-0 max-w-[1400px] flex-1 px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-10">{children}</main>
        </div>
        <BottomNav />
      </div>
    </PwaProvider>
  );
}
