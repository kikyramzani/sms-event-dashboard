import type { EventScope } from "./types";

function cell(v: string | number): string {
  const s = String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Budget & realization CSV in the same column order as the "Realization" sheet. */
export function budgetCsv(data: Pick<EventScope, "items" | "pillars">): string {
  const header = ["Pilar", "Sub-program", "Item", "Qty", "Satuan", "Harga satuan (Rp)", "Anggaran (Rp)", "Terikat (Rp)", "Realisasi (Rp)", "Varian (Rp)", "Status bayar", "Catatan"];
  const rows = data.items
    .filter((i) => !i.archived)
    .map((i) => {
      const pillar = data.pillars.find((p) => p.id === i.pillarId)?.name ?? "";
      const variance = i.budget.actual ? i.budget.amount - i.budget.actual : 0;
      return [pillar, i.subProgram, i.name, i.budget.qty, i.budget.unit, i.budget.unitPrice, i.budget.amount, i.budget.committed, i.budget.actual, variance, i.budget.payment, i.note ?? ""];
    });
  return [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8"): void {
  const blob = new Blob(["﻿", text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
