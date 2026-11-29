"use client";

import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";

/** Small ⓘ button that explains how a number is calculated. */
export function InfoTip({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="grid size-6 place-items-center rounded-full text-muted transition hover:bg-sunken hover:text-brand"
        aria-label={`Cara hitung: ${title}`}
        aria-expanded={open}
      >
        <Info className="size-3.5" />
      </button>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-30 cursor-default" aria-label="Tutup" onClick={() => setOpen(false)} />
          <span role="dialog" className="anim-fade absolute right-0 top-7 z-40 w-[min(300px,80vw)] rounded-2xl border border-line bg-surface p-3.5 text-left text-xs leading-relaxed text-ink-2 shadow-[var(--shadow-pop)]">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">{title}</span>
            {children}
          </span>
        </>
      ) : null}
    </span>
  );
}
