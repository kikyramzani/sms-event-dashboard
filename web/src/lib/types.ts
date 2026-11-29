export type RoleId =
  | "staff_event"
  | "staff_design"
  | "spv_design"
  | "section_head"
  | "head_ep"
  | "head_mkt";

export interface User {
  id: string;
  name: string;
  role: RoleId;
}

export type ColorKey = "blue" | "violet" | "green" | "orange" | "rose" | "teal";
export type IconKey = "mic" | "sparkles" | "megaphone" | "truck" | "ticket" | "box";

export interface StageDef {
  id: string;
  name: string;
  weight: number;
}

export interface Pillar {
  id: string;
  name: string;
  icon: IconKey;
  color: ColorKey;
  weight: number;
  stages: StageDef[];
  archived: boolean;
}

export interface StageProgress {
  planDate?: string; // ISO yyyy-mm-dd
  actualDate?: string;
  docNo?: string;
  doneBy?: string;
}

export type ManualStatus = "none" | "blocked" | "waiting";
export type PaymentStatus = "belum" | "dp" | "lunas";

export interface ItemBudget {
  qty: number;
  unit: string;
  unitPrice: number;
  amount: number; // anggaran (bisa termasuk ongkos pasang/bongkar)
  committed: number; // nilai PO / kontrak
  actual: number; // realisasi
  payment: PaymentStatus;
}

export interface Item {
  id: string;
  eventId: string;
  pillarId: string;
  subProgram: string;
  name: string;
  picId?: string;
  vendor?: string;
  zone?: string;
  dDay?: string;
  note?: string;
  stages: Record<string, StageProgress>;
  manualStatus: ManualStatus;
  blockedReason?: string;
  budget: ItemBudget;
  archived: boolean;
  updatedAt: string;
}

export type ItemStatus = "not_started" | "in_progress" | "waiting" | "done" | "blocked";

export interface Comment {
  id: string;
  targetId: string; // item id or design asset id
  userId: string;
  text: string;
  at: string;
}

export interface Activity {
  id: string;
  eventId?: string;
  targetId?: string;
  userId: string;
  text: string;
  at: string;
}

export type DesignStage = "brief" | "draft" | "revisi" | "spv" | "head" | "final";
export type AssetGroup = "Outdoor" | "Indoor" | "Digital" | "Key Visual";

export interface DesignVersion {
  v: number;
  note: string;
  at: string;
  by: string;
  link?: string; // link file (Drive / Canva), only http(s)
}

export interface DesignAsset {
  id: string;
  eventId: string;
  name: string;
  group: AssetGroup;
  size: string;
  qty: number;
  location: string;
  picId?: string;
  deadline?: string;
  stage: DesignStage;
  revisions: number;
  versions: DesignVersion[];
  archived: boolean;
}

export interface TargetPoint {
  daysBefore: number;
  percent: number;
}

export interface EventInfo {
  name: string;
  theme: string;
  startDate: string;
  endDate: string;
  location: string;
  description: string;
  revenueBudget: number;
  revenueActual: number;
}

export interface ColumnPrefs {
  pic: boolean;
  stages: boolean;
  budget: boolean;
  dDay: boolean;
  subProgram: boolean;
}

/** Per-event calculation settings. */
export interface Settings {
  targetCurve: TargetPoint[];
  warnAt: number; // 0.8 = 80%
  dueSoonDays: number;
}

export type EventPhase = "persiapan" | "berlangsung" | "selesai";

export interface EventRecord {
  id: string;
  info: EventInfo;
  pillars: Pillar[];
  settings: Settings;
  archived: boolean;
  createdAt: string;
}

export interface AppData {
  version: number;
  events: EventRecord[];
  items: Item[];
  assets: DesignAsset[];
  comments: Comment[];
  activity: Activity[];
  users: User[];
  columns: ColumnPrefs;
}

/** Everything that belongs to one event, as most screens and calculations need it. */
export interface EventScope {
  eventId: string;
  event: EventInfo;
  pillars: Pillar[];
  settings: Settings;
  items: Item[];
  assets: DesignAsset[];
  users: User[];
}
