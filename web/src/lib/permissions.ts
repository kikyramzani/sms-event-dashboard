import type { DesignStage, RoleId } from "./types";

export const ROLE_LABEL: Record<RoleId, string> = {
  staff_event: "Staff Event",
  staff_design: "Staff Design Promotion",
  spv_design: "Supervisor Design",
  section_head: "Section Head of Event & Promotion",
  head_ep: "Head of Event & Promotion",
  head_mkt: "Head of Marketing",
};

export const ROLE_SHORT: Record<RoleId, string> = {
  staff_event: "Staff Event",
  staff_design: "Staff Design",
  spv_design: "SPV Design",
  section_head: "Section Head E&P",
  head_ep: "Head of E&P",
  head_mkt: "Head of Marketing",
};

export type Action =
  | "item.updateOwn" // isi tanggal aktual, catatan, komentar di item sendiri
  | "item.updateAny"
  | "item.manage" // tambah, ubah PIC, tanggal rencana, arsip, hapus
  | "item.approve"
  | "budget.edit"
  | "design.upload"
  | "design.manage"
  | "design.approveSpv"
  | "design.approveHead"
  | "settings.edit"
  | "report.compose"
  | "event.create" // buat event baru
  | "event.archive"; // arsipkan / hapus event

const MATRIX: Record<Action, RoleId[]> = {
  "item.updateOwn": ["staff_event", "staff_design", "spv_design", "section_head", "head_ep"],
  "item.updateAny": ["section_head", "head_ep"],
  "item.manage": ["section_head", "head_ep"],
  "item.approve": ["section_head", "head_ep"],
  "budget.edit": ["staff_event", "staff_design", "spv_design", "section_head", "head_ep"],
  "design.upload": ["staff_design", "spv_design"],
  "design.manage": ["spv_design", "section_head", "head_ep"],
  "design.approveSpv": ["spv_design"],
  "design.approveHead": ["head_ep"],
  "settings.edit": ["head_ep"],
  "report.compose": ["section_head", "head_ep", "head_mkt"],
  "event.create": ["section_head", "head_ep"],
  "event.archive": ["head_ep"],
};

export function can(role: RoleId | undefined, action: Action): boolean {
  if (!role) return false;
  return MATRIX[action].includes(role);
}

/** Whether a user may edit a given item: own items, or any item for managers. */
export function canEditItem(role: RoleId | undefined, userId: string | undefined, picId?: string): boolean {
  if (can(role, "item.updateAny")) return true;
  return can(role, "item.updateOwn") && Boolean(userId) && userId === picId;
}

export const DESIGN_STAGES: { id: DesignStage; label: string; short: string; hint: string }[] = [
  { id: "brief", label: "Brief", short: "Brief", hint: "Kebutuhan & ukuran" },
  { id: "draft", label: "Draft", short: "Draft", hint: "Versi pertama" },
  { id: "revisi", label: "Revisi", short: "Revisi", hint: "Perbaikan dari feedback" },
  { id: "spv", label: "Approval SPV", short: "SPV", hint: "Supervisor Design" },
  { id: "head", label: "Approval Head", short: "Head", hint: "Head of E&P" },
  { id: "final", label: "Final", short: "Final", hint: "Siap cetak / tayang" },
];
