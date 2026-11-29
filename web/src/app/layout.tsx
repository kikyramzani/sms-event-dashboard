import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "SMS Event Dashboard", template: "%s · SMS Event Dashboard" },
  description: "Pantau kesiapan, design, anggaran, dan laporan event Summarecon Mall Serpong.",
  applicationName: "SMS Event Dashboard",
  appleWebApp: { capable: true, title: "SMS Event", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f3f6fc",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${jakarta.variable} antialiased`}>{children}</body>
    </html>
  );
}
