/**
 * Initial data for "Splendor of Harmony" (CNY & Ramadan 2027, Summarecon Mall Serpong).
 * Budget lines and SPL/SIPP/Nego/Loading dates come from the spreadsheet
 * "Budget CNY & Ramadan 2027". Plan dates for later stages and design progress are estimates.
 */
import type {
  AppData, AssetGroup, ColumnPrefs, DesignAsset, DesignStage, Item, ItemBudget, Pillar, Settings, StageProgress, User,
} from "./types";

export const DATA_VERSION = 3;
export const SEED_EVENT_ID = "ev_soh";

/** Team list is fixed per deployment; older saved data gets the current list. */
export function migrateUsers(currentUserId?: string): { users: User[]; currentUserId?: string } {
  const renamed: Record<string, string> = { u_dimas: "u_murfid" };
  return { users, currentUserId: currentUserId ? renamed[currentUserId] ?? currentUserId : undefined };
}

const users: User[] = [
  { id: "u_alese", name: "Alese Sandria", role: "head_mkt" },
  { id: "u_murfid", name: "Murfid Haluan", role: "head_ep" },
  { id: "u_nadia", name: "Nadia Putri", role: "section_head" },
  { id: "u_fajar", name: "Fajar Nugroho", role: "spv_design" },
  { id: "u_rizky", name: "Rizky Ramadhan", role: "staff_event" },
  { id: "u_salsa", name: "Salsabila Azzahra", role: "staff_event" },
  { id: "u_bima", name: "Bima Saputra", role: "staff_event" },
  { id: "u_tiara", name: "Tiara Anggraini", role: "staff_event" },
  { id: "u_andini", name: "Andini Larasati", role: "staff_design" },
  { id: "u_yoga", name: "Yoga Prasetyo", role: "staff_design" },
  { id: "u_citra", name: "Citra Maharani", role: "staff_design" },
];

export const DEFAULT_PILLARS: Pillar[] = [
  {
    id: "talent", name: "Talent", icon: "mic", color: "violet", weight: 30, archived: false,
    stages: [
      { id: "spl", name: "SPL Signed", weight: 10 }, { id: "sipp", name: "SIPP / PO", weight: 15 },
      { id: "nego", name: "Nego", weight: 10 }, { id: "po", name: "PO / SPK", weight: 15 },
      { id: "kontrak", name: "Kontrak", weight: 15 }, { id: "rider", name: "Rider Teknis", weight: 10 },
      { id: "gladi", name: "Gladi", weight: 10 }, { id: "tampil", name: "Tampil", weight: 15 },
    ],
  },
  {
    id: "dekorasi", name: "Dekorasi", icon: "sparkles", color: "orange", weight: 30, archived: false,
    stages: [
      { id: "spl", name: "SPL Signed", weight: 10 }, { id: "sipp", name: "SIPP / PO", weight: 15 },
      { id: "nego", name: "Nego", weight: 10 }, { id: "po", name: "PO / SPK", weight: 15 },
      { id: "kontrak", name: "Kontrak", weight: 10 }, { id: "produksi", name: "Produksi", weight: 15 },
      { id: "loading", name: "Loading / Instalasi", weight: 20 }, { id: "bongkar", name: "Bongkar", weight: 5 },
    ],
  },
  {
    id: "promosi", name: "Design & Promosi", icon: "megaphone", color: "blue", weight: 20, archived: false,
    stages: [
      { id: "sipp", name: "SIPP / PO", weight: 15 }, { id: "po", name: "PO / SPK", weight: 15 },
      { id: "design", name: "Design Final", weight: 25 }, { id: "produksi", name: "Produksi / Setup", weight: 20 },
      { id: "tayang", name: "Pasang / Tayang", weight: 25 },
    ],
  },
  {
    id: "program", name: "Program Belanja", icon: "ticket", color: "green", weight: 10, archived: false,
    stages: [
      { id: "konsep", name: "Konsep & Mekanisme", weight: 20 }, { id: "approval", name: "Approval", weight: 20 },
      { id: "setup", name: "Setup Voucher", weight: 20 }, { id: "berjalan", name: "Berjalan", weight: 30 },
      { id: "rekap", name: "Rekap Hasil", weight: 10 },
    ],
  },
  {
    id: "logistik", name: "Logistik", icon: "truck", color: "teal", weight: 10, archived: false,
    stages: [
      { id: "sipp", name: "SIPP", weight: 25 }, { id: "po", name: "PO", weight: 25 },
      { id: "delivery", name: "Delivery", weight: 40 }, { id: "selesai", name: "Selesai", weight: 10 },
    ],
  },
];

const NOW = "2026-11-29T09:00:00.000Z";

function budget(qty: number, unit: string, unitPrice: number, amount = qty * unitPrice, actual = 0): ItemBudget {
  return { qty, unit, unitPrice, amount, committed: 0, actual, payment: "belum" };
}

type Stages = Record<string, StageProgress>;
let seq = 0;

function item(
  pillarId: string, subProgram: string, name: string, picId: string, b: ItemBudget,
  stages: Stages, extra: Partial<Item> = {},
): Item {
  seq += 1;
  return {
    id: `it_${String(seq).padStart(3, "0")}`, eventId: SEED_EVENT_ID, pillarId, subProgram, name, picId, stages, budget: b,
    manualStatus: "none", archived: false, updatedAt: NOW, ...extra,
  };
}

/** Talent stages from the checklist sheet, later stages estimated. */
function talentStages(loading: string, show: string, nego?: string, contractPlan = "2026-12-11"): Stages {
  return {
    spl: { planDate: "2026-11-20" },
    sipp: { planDate: "2026-11-20", actualDate: "2026-11-23" },
    nego: { planDate: "2026-11-27", actualDate: nego },
    po: { planDate: "2026-12-04" },
    kontrak: { planDate: contractPlan },
    rider: { planDate: "2027-01-08" },
    gladi: { planDate: loading },
    tampil: { planDate: show },
  };
}

function decoStages(loading: string, withSpl: boolean): Stages {
  return {
    spl: withSpl ? { planDate: "2026-11-20" } : {},
    sipp: { planDate: "2026-11-20", actualDate: "2026-11-23" },
    nego: { planDate: "2026-11-27" },
    po: { planDate: "2026-12-04" },
    kontrak: { planDate: "2026-12-11" },
    produksi: { planDate: "2027-01-08" },
    loading: { planDate: loading },
    bongkar: { planDate: "2027-03-22" },
  };
}

function promoStages(install: string): Stages {
  return {
    sipp: { planDate: "2026-12-04" }, po: { planDate: "2026-12-11" },
    design: { planDate: "2026-12-18" }, produksi: { planDate: "2027-01-08" },
    tayang: { planDate: install },
  };
}

function logStages(delivery: string): Stages {
  return {
    sipp: { planDate: "2026-12-04" }, po: { planDate: "2026-12-11" },
    delivery: { planDate: delivery }, selesai: { planDate: "2027-03-22" },
  };
}

function buildItems(): Item[] {
  seq = 0;
  const OUT = "2027-01-14";
  const IN = "2027-01-18";
  return [
    item("talent", "CNY", "Barongsai (Tonggak, Lantai & Meja)", "u_rizky", budget(7, "Hari", 23_000_000),
      talentStages("2027-01-22", "2027-01-23"), { dDay: "2027-01-23", note: "7 hari: 23, 24, 30, 31 Jan & 6, 7, 20 Feb 2027" }),
    item("talent", "CNY", "Bian Lian", "u_rizky", budget(4, "Hari", 8_000_000),
      talentStages("2027-01-20", "2027-01-21"), { dDay: "2027-01-21", note: "4 hari: 21, 31 Jan & 6, 20 Feb 2027" }),
    item("talent", "CNY", "Prosperity Drum Show", "u_salsa", budget(4, "Hari", 4_500_000),
      talentStages("2027-01-20", "2027-01-21"), { dDay: "2027-01-21", note: "4 hari: 21, 31 Jan & 6, 20 Feb 2027" }),
    item("talent", "CNY", "Artist Performance", "u_salsa", budget(1, "Hari", 35_000_000, 35_000_000, 64_000_000),
      talentStages("2027-02-06", "2027-02-07", "2026-11-26", "2026-12-01"),
      { dDay: "2027-02-07", note: "7 Feb 2027 (Alena Wu) + uang makan Rp2.500.000" }),
    item("talent", "Ramadan", "Arabian Musical", "u_salsa", budget(8, "Hari", 6_250_000),
      talentStages("2027-02-12", "2027-02-13"), { dDay: "2027-02-13", note: "13, 14, 20, 21, 27, 28 Feb & 6 Mar 2027" }),
    item("talent", "Ramadan", "Darbuka Dance", "u_rizky", budget(3, "Hari", 5_000_000),
      talentStages("2027-03-06", "2027-03-07"), { dDay: "2027-03-07", note: "7, 9, 10 Mar 2027" }),
    item("talent", "Ramadan", "Rampak Bedug", "u_rizky", budget(8, "Lot", 1_250_000),
      talentStages("2027-02-12", "2027-02-13"), { dDay: "2027-02-13", note: "13, 14, 20, 21, 27, 28 Feb & 9, 10 Mar 2027" }),

    item("dekorasi", "CNY", "Stage + Backdrop", "u_bima", budget(1, "Lot", 100_000_000),
      decoStages("2027-01-21", false), { dDay: "2027-01-21", zone: "Circle Atrium & Broadway" }),
    item("dekorasi", "CNY", "Sticker Lobby", "u_bima", budget(1, "Lot", 21_940_000),
      decoStages("2027-01-21", false), { dDay: "2027-01-21", zone: "Lobby Utama 2,44×1,12 m · Lobby Utara 2,48×1,15 m" }),
    item("dekorasi", "CNY", "Animatronic Goat", "u_bima", budget(1, "Lot", 160_000_000),
      decoStages("2027-02-05", true), { dDay: "2027-02-05", zone: "Circle Atrium", note: "Animatronic ukuran 2 × 4 m" }),
    item("dekorasi", "CNY", "Sticker Cover Pilar Broadway", "u_bima", budget(6, "Pcs", 600_000),
      decoStages("2027-01-21", false), { dDay: "2027-01-21", zone: "Broadway", note: "Flexi 2,5 × 5 m" }),

    item("promosi", "CNY", "Baliho 5×3 m", "u_andini", budget(1, "pcs", 480_000, 810_000), promoStages(OUT), { note: "Termasuk pasang & bongkar Rp330.000" }),
    item("promosi", "CNY", "Baliho 4×6 m", "u_andini", budget(1, "pcs", 768_000, 1_296_000), promoStages(OUT), { note: "Termasuk pasang & bongkar Rp528.000" }),
    item("promosi", "CNY", "Baliho Uptown Park 4,5×3 m", "u_andini", budget(1, "pcs", 432_000, 729_000), promoStages(OUT), { note: "Termasuk pasang & bongkar Rp297.000" }),
    item("promosi", "CNY", "Umbul-umbul 1×3,2 m", "u_yoga", budget(20, "pcs", 60_800, 1_716_000), promoStages(OUT)),
    item("promosi", "CNY", "Umbul-umbul Plat 88×375 cm", "u_yoga", budget(13, "pcs", 62_700, 1_140_100), promoStages(OUT)),
    item("promosi", "CNY", "Umbul-umbul Boulevard 1,1×4,5 m", "u_yoga", budget(16, "pcs", 94_050, 1_904_800), promoStages(OUT)),
    item("promosi", "CNY", "Railing Banner 70×180 cm", "u_citra", budget(10, "pcs", 47_880, 678_800), promoStages(IN)),
    item("promosi", "CNY", "Sticker Revolving 156×70 cm", "u_citra", budget(3, "pcs", 87_360, 376_740), promoStages(IN)),
    item("promosi", "CNY", "Umbul-umbul Dinding Dalam 1×3,9 m", "u_citra", budget(6, "pcs", 148_200, 1_309_200), promoStages(IN)),
    item("promosi", "CNY", "Giant Banner 2×6 m", "u_citra", budget(1, "pcs", 1_152_000, 1_548_000), promoStages(IN)),
    item("promosi", "CNY", "Poster 50×70 cm", "u_citra", budget(5, "pcs", 24_500), promoStages(IN)),
    item("promosi", "CNY", "Duratrant 63×88 cm", "u_citra", budget(2, "pcs", 70_000), promoStages(IN)),
    item("promosi", "CNY", "IG & FB Ads", "u_andini", budget(1, "Lot", 5_000_000), promoStages("2027-01-15")),
    item("promosi", "CNY", "Official Accounts", "u_andini", budget(1, "Lot", 5_000_000), promoStages("2027-01-15")),
    item("promosi", "CNY", "KOL", "u_andini", budget(1, "Lot", 10_000_000), promoStages("2027-01-20")),
    item("promosi", "CNY", "Printing lainnya", "u_yoga", budget(1, "Lot", 5_228_860), promoStages(IN)),
    item("promosi", "Ramadan", "IG & FB Ads Ramadan", "u_andini", budget(1, "Lot", 5_000_000), promoStages("2027-02-15")),

    item("program", "Ramadan", "Voucher Belanja SMS", "u_tiara", budget(32, "hari", 1_900_000), {
      konsep: { planDate: "2026-12-04" }, approval: { planDate: "2026-12-11" }, setup: { planDate: "2027-01-15" },
      berjalan: { planDate: "2027-01-25" }, rekap: { planDate: "2027-03-22" },
    }, { dDay: "2027-01-25", note: "Senin–Kamis, 25 Jan – 18 Mar 2027, 32 hari weekday program" }),

    item("logistik", "CNY", "UM Logistik", "u_tiara", budget(1, "Lot", 15_000_000), logStages("2027-01-20")),
    item("logistik", "CNY", "Sewa Sound & Lighting", "u_bima", budget(1, "Lot", 25_000_000), logStages("2027-01-20")),
    item("logistik", "Ramadan", "Logistik Ramadan", "u_tiara", budget(1, "Lot", 9_740_000), logStages("2027-02-20")),
  ];
}

function asset(
  id: string, name: string, group: AssetGroup, size: string, qty: number, location: string,
  picId: string, deadline: string, stage: DesignStage, revisions = 0,
): DesignAsset {
  const count = stage === "brief" ? 0 : Math.max(1, revisions + 1);
  return {
    id, eventId: SEED_EVENT_ID, name, group, size, qty, location, picId, deadline, stage, revisions, archived: false,
    versions: Array.from({ length: count }, (_, i) => ({
      v: i + 1, by: picId, at: NOW, note: i === 0 ? "Versi awal" : `Revisi ke-${i}`,
    })),
  };
}

function buildAssets(): DesignAsset[] {
  return [
    asset("as_kv", "Key Visual Splendor of Harmony", "Key Visual", "Master KV", 1, "Semua media", "u_andini", "2026-12-04", "spv", 2),
    asset("as_stage", "Stage Backdrop", "Key Visual", "Sesuai vendor", 1, "Circle Atrium & Broadway", "u_andini", "2026-12-11", "revisi", 1),
    asset("as_b53", "Baliho 5×3 m", "Outdoor", "500 × 300 cm", 1, "Outdoor", "u_andini", "2026-12-18", "draft"),
    asset("as_b46", "Baliho 4×6 m", "Outdoor", "400 × 600 cm", 1, "Outdoor", "u_andini", "2026-12-18", "draft"),
    asset("as_bup", "Baliho Uptown Park", "Outdoor", "450 × 300 cm", 1, "Uptown Park", "u_andini", "2026-12-18", "brief"),
    asset("as_uu", "Umbul-umbul", "Outdoor", "100 × 320 cm", 20, "Jalan masuk", "u_yoga", "2026-12-18", "brief"),
    asset("as_uup", "Umbul-umbul Plat", "Outdoor", "88 × 375 cm", 13, "Area parkir", "u_yoga", "2026-12-18", "brief"),
    asset("as_uub", "Umbul-umbul Boulevard", "Outdoor", "110 × 450 cm", 16, "Boulevard", "u_yoga", "2026-12-18", "brief"),
    asset("as_rb", "Railing Banner", "Indoor", "70 × 180 cm", 10, "Railing void", "u_citra", "2026-12-18", "head", 1),
    asset("as_sr", "Sticker Revolving", "Indoor", "156 × 70 cm", 3, "Pintu revolving", "u_citra", "2026-12-18", "draft"),
    asset("as_ud", "Umbul-umbul Dinding Dalam (2 sisi)", "Indoor", "100 × 390 cm", 6, "Koridor", "u_citra", "2026-12-18", "brief"),
    asset("as_gb", "Giant Banner (2 sisi)", "Indoor", "200 × 600 cm", 1, "Atrium", "u_citra", "2026-12-18", "draft"),
    asset("as_po", "Poster", "Indoor", "50 × 70 cm", 5, "Lift & lobby", "u_citra", "2026-12-18", "brief"),
    asset("as_du", "Duratrant", "Indoor", "63 × 88 cm", 2, "Lobby", "u_citra", "2026-12-18", "brief"),
    asset("as_igf", "IG Feed", "Digital", "1080 × 1350 px", 6, "Instagram", "u_yoga", "2027-01-10", "revisi", 3),
    asset("as_igs", "IG Story", "Digital", "1080 × 1920 px", 6, "Instagram", "u_yoga", "2027-01-10", "draft"),
    asset("as_web", "Banner Summarecon Apps", "Digital", "1125 × 600 px", 2, "Summarecon Apps", "u_andini", "2027-01-10", "final", 1),
  ];
}

export const DEFAULT_SETTINGS: Settings = {
  targetCurve: [
    { daysBefore: 90, percent: 10 }, { daysBefore: 60, percent: 30 }, { daysBefore: 30, percent: 70 },
    { daysBefore: 14, percent: 90 }, { daysBefore: 1, percent: 100 },
  ],
  warnAt: 0.8,
  dueSoonDays: 3,
};

export const DEFAULT_COLUMNS: ColumnPrefs = { pic: true, stages: true, budget: true, dDay: true, subProgram: false };

export function createSeed(): AppData {
  return {
    version: DATA_VERSION,
    events: [
      {
        id: SEED_EVENT_ID,
        archived: false,
        createdAt: NOW,
        info: {
          name: "Splendor of Harmony",
          theme: "CNY & Ramadan 2027",
          startDate: "2027-01-21",
          endDate: "2027-03-21",
          location: "Summarecon Mall Serpong · Circle Atrium & Broadway",
          description:
            "Rangkaian perayaan Chinese New Year dan Ramadan 2027 yang mengangkat harmoni dua tradisi dalam satu kesatuan dekorasi dan pengalaman.",
          revenueBudget: 435_000_000,
          revenueActual: 0,
        },
        pillars: DEFAULT_PILLARS,
        settings: DEFAULT_SETTINGS,
      },
    ],
    items: buildItems(),
    assets: buildAssets(),
    comments: [
      { id: "c_1", targetId: "it_004", userId: "u_salsa", at: NOW,
        text: "Fee final Alena Wu Rp64 jt sudah termasuk uang makan. Mohon arahan karena di atas anggaran." },
      { id: "c_2", targetId: "as_kv", userId: "u_fajar", at: NOW,
        text: "Elemen kambing dan ketupat sudah seimbang. Naikkan kontras judul sedikit lagi." },
    ],
    activity: [
      { id: "a_1", eventId: SEED_EVENT_ID, targetId: "it_004", userId: "u_salsa", at: NOW, text: "mengisi Nego selesai untuk Artist Performance" },
    ],
    columns: DEFAULT_COLUMNS,
    users,
  };
}
