import { ImageResponse } from "next/og";

const VARIANTS: Record<string, { size: number; maskable: boolean }> = {
  "192.png": { size: 192, maskable: false },
  "512.png": { size: 512, maskable: false },
  "maskable-512.png": { size: 512, maskable: true },
};

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((name) => ({ name }));
}

/** PNG app icons for the PWA manifest (Android needs raster 192/512 + a maskable variant). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const v = VARIANTS[name];
  if (!v) return new Response("Not found", { status: 404 });
  const mark = v.maskable ? v.size * 0.62 : v.size * 0.82;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg, #4B78FF, #1C3BB8)",
          borderRadius: v.maskable ? 0 : v.size * 0.27,
        }}
      >
        <svg width={mark} height={mark} viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="4" />
          <path d="M24 11a13 13 0 1 1-13 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 16.5c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z" fill="#FFB534" />
        </svg>
      </div>
    ),
    { width: v.size, height: v.size },
  );
}
