import { ImageResponse } from "next/og";

export const alt = "Musée des possibles — une traversée de 2006 à 2046";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%", 
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        color: "#f2ecdf",
        background:
          "radial-gradient(ellipse at 50% 110%, #536e62 0%, #171d19 42%, #090b0a 100%)",
        fontFamily: "Georgia, serif",
      }}
    >
      <div
        style={{
          width: 220,
          height: 320,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid rgba(167, 229, 210, 0.75)",
          borderRadius: "50% 50% 0 0",
          boxShadow: "0 0 80px rgba(167, 229, 210, 0.2)",
          color: "#a7e5d2",
          fontSize: 64,
        }}
      >
        2046
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 62, lineHeight: 1.05 }}>
          Le musée des possibles
        </div>
        <div style={{ color: "#c5bca9", fontSize: 30, lineHeight: 1.35 }}>
          Une traversée de 2006 à 2046
        </div>
      </div>
    </div>,
    { ...size },
  );
}
