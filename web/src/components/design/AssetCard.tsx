import clsx from "clsx";
import { CalendarDays, Layers, RefreshCw } from "lucide-react";
import { Avatar, Chip } from "@/components/ui/primitives";
import { daysBetween, parseDate } from "@/lib/calc";
import { shortDate } from "@/lib/format";
import type { AssetGroup, DesignAsset, User } from "@/lib/types";

export const GROUP_TONE: Record<AssetGroup, string> = {
  "Key Visual": "from-[#4b78ff] to-[#7b5cf0]",
  Outdoor: "from-[#f08c24] to-[#ffb534]",
  Indoor: "from-[#129ea3] to-[#22b573]",
  Digital: "from-[#e8506a] to-[#f08c24]",
};

export function AssetCard({ asset, pic, today, onOpen, waitingForMe }: { asset: DesignAsset; pic?: User; today: Date; onOpen: () => void; waitingForMe: boolean }) {
  const d = asset.deadline ? daysBetween(today, parseDate(asset.deadline)) : undefined;
  const late = asset.stage !== "final" && d !== undefined && d < 0;
  const soon = asset.stage !== "final" && d !== undefined && d >= 0 && d <= 3;
  return (
    <button type="button" onClick={onOpen}
      className={clsx("grid w-full gap-2.5 rounded-2xl border bg-surface p-3 text-left shadow-[0_1px_2px_rgb(16_27_61/0.05)] transition hover:-translate-y-px hover:shadow-[var(--shadow-card)]",
        waitingForMe ? "border-brand ring-2 ring-brand/15" : "border-line")}>
      <span className={clsx("relative grid h-16 place-items-center overflow-hidden rounded-xl bg-gradient-to-br text-white", GROUP_TONE[asset.group])}>
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-90">{asset.group}</span>
        <span className="absolute bottom-1.5 right-2 rounded-md bg-black/20 px-1.5 text-[10px] font-semibold">{asset.size}</span>
      </span>
      <span className="text-[13px] font-bold leading-snug">{asset.name}</span>
      <span className="flex flex-wrap items-center gap-1.5">
        {waitingForMe ? <Chip tone="info">Menunggu Anda</Chip> : null}
        {asset.revisions > 0 ? <Chip tone={asset.revisions >= 3 ? "bad" : "warn"}><RefreshCw className="size-3" />Revisi {asset.revisions}×</Chip> : null}
        {asset.versions.length > 0 ? <Chip><Layers className="size-3" />v{asset.versions.length}</Chip> : null}
      </span>
      <span className="flex items-center justify-between gap-2 text-[11px]">
        <span className={clsx("inline-flex items-center gap-1 whitespace-nowrap font-semibold", late ? "text-bad" : soon ? "text-warn" : "text-muted")}>
          <CalendarDays className="size-3.5" /> {asset.stage === "final" ? "Selesai" : shortDate(asset.deadline)}
        </span>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-muted">{asset.qty} pcs <Avatar name={pic?.name} size={22} /></span>
      </span>
    </button>
  );
}
