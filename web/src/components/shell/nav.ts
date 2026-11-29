import { CalendarDays, CalendarRange, FileText, LayoutDashboard, ListChecks, Palette, Settings, Wallet } from "lucide-react";
import type { Action } from "@/lib/permissions";

export interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  requires?: Action;
  mobile?: boolean;
}

export const NAV: NavItem[] = [
  { href: "/events", label: "Semua Event", icon: CalendarRange },
  { href: "/calendar", label: "Jadwal Event", icon: CalendarDays },
  { href: "/overview", label: "Overview", icon: LayoutDashboard, mobile: true },
  { href: "/tracker", label: "Tracker", icon: ListChecks, mobile: true },
  { href: "/design", label: "Papan Design", icon: Palette, mobile: true },
  { href: "/budget", label: "Anggaran", icon: Wallet, mobile: true },
  { href: "/report", label: "Laporan", icon: FileText },
  { href: "/settings", label: "Pengaturan", icon: Settings, requires: "settings.edit" },
];
