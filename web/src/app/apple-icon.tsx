import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** PNG home-screen icon for iOS, drawn from the same mark as icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg, #4B78FF, #1C3BB8)",
        }}
      >
        <svg width="150" height="150" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="4" />
          <path d="M24 11a13 13 0 1 1-13 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 16.5c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z" fill="#FFB534" />
        </svg>
      </div>
    ),
    size,
  );
}
