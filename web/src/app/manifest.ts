import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SMS Event Dashboard",
    short_name: "SMS Event",
    description: "Pantau kesiapan, design, anggaran, dan laporan event Summarecon Mall Serpong.",
    lang: "id",
    start_url: "/overview",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f3f6fc",
    theme_color: "#f3f6fc",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      { name: "Tracker", url: "/tracker", description: "Daftar item dan tahapan" },
      { name: "Papan Design", url: "/design", description: "Aset design dan approval" },
    ],
  };
}
