"use client";

import { Chip } from "@/components/ui/primitives";
import { DESIGN_STAGES } from "@/lib/permissions";
import { shortDate } from "@/lib/format";
import type { AssetGroup, DesignAsset, User } from "@/lib/types";
import { GROUP_TONE } from "./AssetCard";

const ORDER: AssetGroup[] = ["Key Visual", "Outdoor", "Indoor", "Digital"];

/** "Sizing Asset / Media Promo SMS": every asset with its size, quantity, location and design status. */
export function SizingCatalog({ assets, users, onOpen }: { assets: DesignAsset[]; users: User[]; onOpen: (id: string) => void }) {
  return (
    <div className="grid gap-4">
      {ORDER.map((g) => {
        const rows = assets.filter((a) => a.group === g);
        if (rows.length === 0) return null;
        const pcs = rows.reduce((s, a) => s + a.qty, 0);
        return (
          <section key={g} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className={`size-3 rounded-full bg-gradient-to-br ${GROUP_TONE[g]}`} aria-hidden="true" />
              <h2 className="text-sm font-bold">{g}</h2>
              <span className="text-xs text-muted">{rows.length} jenis · {pcs} pcs</span>
            </header>
            <div className="scroll-x">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
                    <th className="px-4 py-2.5">Media</th><th className="px-3 py-2.5">Ukuran</th><th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-3 py-2.5">Lokasi</th><th className="px-3 py-2.5">PIC</th><th className="px-3 py-2.5">Tenggat</th><th className="px-3 py-2.5">Status design</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => (
                    <tr key={a.id} className="cursor-pointer border-t border-line/70 hover:bg-sunken" onClick={() => onOpen(a.id)}>
                      <td className="px-4 py-2.5 font-semibold"><button type="button" className="text-left hover:text-brand" onClick={() => onOpen(a.id)}>{a.name}</button></td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[12px] text-ink-2">{a.size}</td>
                      <td className="px-3 py-2.5 text-right num">{a.qty}</td>
                      <td className="px-3 py-2.5 text-ink-2">{a.location}</td>
                      <td className="px-3 py-2.5 text-ink-2">{users.find((u) => u.id === a.picId)?.name.split(" ")[0] ?? "–"}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-ink-2 num">{shortDate(a.deadline)}</td>
                      <td className="px-3 py-2.5"><Chip tone={a.stage === "final" ? "ok" : a.stage === "revisi" ? "warn" : "info"}>{DESIGN_STAGES.find((s) => s.id === a.stage)?.label}</Chip></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
