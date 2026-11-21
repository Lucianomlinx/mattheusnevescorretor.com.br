import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d1c38",
          color: "#c9ab6b",
          fontSize: 96,
          fontFamily: "Georgia, serif",
          letterSpacing: -4,
        }}
      >
        MN
      </div>
    ),
    size,
  );
}
