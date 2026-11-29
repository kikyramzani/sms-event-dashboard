"use client";

import { useState } from "react";
import { Download, Share, SquarePlus } from "lucide-react";
import clsx from "clsx";
import { usePwa } from "./PwaProvider";
import { Sheet } from "@/components/ui/Sheet";

/** "Pasang Aplikasi": native prompt on Android/desktop Chrome, step-by-step guide on iOS Safari. */
export function InstallButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { canInstall, isIos, install } = usePwa();
  const [guideOpen, setGuideOpen] = useState(false);
  if (!canInstall) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (isIos ? setGuideOpen(true) : install())}
        className={clsx(
          "inline-flex items-center gap-2 rounded-xl font-semibold text-brand transition hover:bg-brand-soft",
          compact ? "size-10 justify-center" : "h-10 px-3 text-sm",
          className,
        )}
        aria-label="Pasang aplikasi"
      >
        <Download className="size-[18px]" />
        {compact ? null : "Pasang Aplikasi"}
      </button>
      <Sheet open={guideOpen} onClose={() => setGuideOpen(false)} title="Pasang di iPhone / iPad" subtitle="Aplikasi akan muncul di layar utama seperti aplikasi biasa.">
        <ol className="grid gap-4 text-sm text-ink-2">
          <li className="flex gap-3"><Share className="mt-0.5 size-5 shrink-0 text-brand" />Ketuk tombol <b>Bagikan</b> di Safari (kotak dengan panah ke atas).</li>
          <li className="flex gap-3"><SquarePlus className="mt-0.5 size-5 shrink-0 text-brand" />Pilih <b>Tambah ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.</li>
          <li className="flex gap-3"><Download className="mt-0.5 size-5 shrink-0 text-brand" />Buka <b>SMS Event</b> dari layar utama.</li>
        </ol>
      </Sheet>
    </>
  );
}
