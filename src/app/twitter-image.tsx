import { ImageResponse } from "next/og";

export const alt = "Huzaif Mushtaq (huzfm), Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#000",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: "#a78bfa" }}>
          @huzfm
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>
            Huzaif Mushtaq
          </div>
          <div style={{ fontSize: 38, color: "#d1d5db" }}>
            Software Engineer at Claids · Freelance full-stack developer
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Next.js", "Node.js", "PostgreSQL", "Three.js", "Docker"].map(
            (t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  fontSize: 24,
                  padding: "8px 20px",
                  borderRadius: 999,
                  border: "2px solid #374151",
                  color: "#e5e7eb",
                }}
              >
                {t}
              </div>
            )
          )}
          <div
            style={{
              display: "flex",
              marginLeft: "auto",
              fontSize: 26,
              color: "#9ca3af",
              alignSelf: "center",
            }}
          >
            huzfm.tech
          </div>
        </div>
      </div>
    ),
    size
  );
}
