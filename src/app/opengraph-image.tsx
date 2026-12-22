import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AllMyResume";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, color: "#fff", background: "linear-gradient(135deg,#6D5BFF,#B23FFF,#FF6B8B)" }}>
      <div style={{ fontSize: 92 }}>AllMyResume</div>
      <div style={{ fontSize: 40 }}>Every version of your career, in one place.</div>
    </div>, size);
}
