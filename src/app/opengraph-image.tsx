import { ImageResponse } from "next/og";

export const alt = "Epictecno, desarrollo web y programación a medida";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#10162f",
          color: "#ffffff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>Epictecno</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>
            Desarrollo web y programación a medida
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "#d5dcec" }}>
            Tiendas online, webs corporativas y sistemas
          </div>
        </div>
        <div style={{ display: "flex", height: 14, width: 260, background: "#ff5a36", borderRadius: 7 }} />
      </div>
    ),
    size,
  );
}
