import type { ItemStatus } from "@/lib/types";
import { Chip, type ChipTone } from "./primitives";

export const STATUS_META: Record<ItemStatus, { label: string; tone: ChipTone }> = {
  not_started: { label: "Not Started", tone: "neutral" },
  in_progress: { label: "In Progress", tone: "info" },
  waiting: { label: "Waiting Approval", tone: "warn" },
  done: { label: "Done", tone: "ok" },
  blocked: { label: "Blocked", tone: "bad" },
};

export const STATUS_ORDER: ItemStatus[] = ["not_started", "in_progress", "waiting", "done", "blocked"];

export function StatusBadge({ status, late = false }: { status: ItemStatus; late?: boolean }) {
  const meta = STATUS_META[status];
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <Chip tone={meta.tone} dot>{meta.label}</Chip>
      {late ? <Chip tone="bad">Terlambat</Chip> : null}
    </span>
  );
}
