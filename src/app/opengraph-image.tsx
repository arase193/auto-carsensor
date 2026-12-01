import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/affiliates";

export const runtime = "edge";
export const alt = `${SITE_NAME} | ${SITE_TAGLINE}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #fff7ed 0%, #f8fafc 55%, #ffedd5 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "64px",
              height: "64px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #f97316, #f59e0b)",
              color: "white",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            AI
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "9999px",
              background: "#ffedd5",
              color: "#c2410c",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            AI 車選びコンシェルジュ
          </div>
        </div>

        {/* Main title */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 900,
              color: "#0f172a",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
            }}
          >
            {SITE_NAME}
          </div>
          <div
            style={{
              fontSize: "34px",
              fontWeight: 600,
              color: "#475569",
              lineHeight: 1.4,
            }}
          >
            「予算30万円でかっこいい車」など漠然とした言葉から、
            ぴったりの車種と少しずらした発見枠をAIが提案
          </div>
        </div>

        {/* Bottom pills */}
        <div style={{ display: "flex", gap: "16px" }}>
          {["自然言語で検索", "予算ずらし発見枠", "47都道府県対応"].map(
            (label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "12px 24px",
                  borderRadius: "14px",
                  background: "white",
                  border: "2px solid #fed7aa",
                  color: "#334155",
                  fontSize: "24px",
                  fontWeight: 700,
                }}
              >
                {label}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
