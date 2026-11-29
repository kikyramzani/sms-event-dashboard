"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import clsx from "clsx";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

/** Responsive panel: bottom sheet on phones, right-side drawer from tablet up. */
export function Sheet({ open, onClose, title, subtitle, children, footer, wide = false }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end">
      <button type="button" aria-label="Tutup" className="anim-fade absolute inset-0 bg-ink/30 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={clsx(
          "anim-sheet relative flex max-h-[92dvh] w-full min-w-0 max-w-full flex-col overflow-hidden rounded-t-[26px] bg-surface shadow-[var(--shadow-pop)] outline-none md:max-h-none md:rounded-none md:rounded-l-[26px]",
          wide ? "md:w-[640px]" : "md:w-[480px]",
        )}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-line-2 md:hidden" aria-hidden="true" />
        <header className="flex items-start gap-3 border-b border-line px-5 pb-4 pt-3 md:pt-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-snug text-ink">{title}</h2>
            {subtitle ? <div className="mt-1 text-xs text-muted">{subtitle}</div> : null}
          </div>
          <button type="button" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-xl text-muted hover:bg-sunken hover:text-ink" aria-label="Tutup panel">
            <X className="size-5" />
          </button>
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-4">{children}</div>
        {footer ? <footer className="pb-safe border-t border-line bg-surface px-5 pt-3">{footer}</footer> : null}
      </div>
    </div>,
    document.body,
  );
}
