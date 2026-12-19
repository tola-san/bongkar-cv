import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Bongkar CV - Free CV Builder for Cambodia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Open Graph card: a captured banner of the landing hero (app/og-banner.png, 1200x630)
 * with the brand mark overlaid in the empty top area. To refresh the banner, re-capture
 * the hero at 1200x630 and replace the PNG.
 */
export default async function OpengraphImage() {
  // No request data is used, so Next renders this once at build time (file is available then).
  const banner = await readFile(join(process.cwd(), "app", "og-banner.png"));
  const bannerSrc = `data:image/png;base64,${banner.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0b0f19",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bannerSrc}
          width={size.width}
          height={size.height}
          alt=""
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 108,
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <svg width="72" height="72" viewBox="0 0 256 256">
            <rect width="256" height="256" rx="64" fill="#141A27" />
            <path
              fill="none"
              stroke="#C6F36B"
              strokeWidth="22"
              strokeLinejoin="round"
              strokeLinecap="round"
              d="M84 56H134a34 34 0 0 1 0 68H84M84 124H146a40 40 0 0 1 0 80H84Z"
            />
            <path d="M112 90H132M112 150H146M112 178H132" stroke="#C6F36B" strokeWidth="12" strokeLinecap="round" />
          </svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#f4f6fb" }}>
            Bongkar&nbsp;<span style={{ color: "#C6F36B" }}>CV</span>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 64,
            right: 56,
            display: "flex",
            fontSize: 26,
            color: "#9aa3b5",
          }}
        >
          Free CV builder · Cambodia
        </div>
      </div>
    ),
    size,
  );
}
