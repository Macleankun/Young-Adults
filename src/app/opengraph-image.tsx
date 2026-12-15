import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Young Adults · Youth Ministry | Lilongwe Central SDA";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#020617",
          backgroundImage:
            "linear-gradient(135deg, #171208 0%, #020617 52%, #04221a 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          border: "8px solid rgba(245, 158, 11, 0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                backgroundColor: "#000000",
                border: "2px solid #f59e0b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
                color: "#fbbf24",
              }}
            >
              AY
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "30px", fontWeight: 900 }}>
                Young Adults
              </span>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: "#f59e0b",
                  textTransform: "uppercase",
                }}
              >
                Lilongwe Central SDA · Youth Ministry
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "rgba(245, 158, 11, 0.16)",
              border: "1px solid rgba(245, 158, 11, 0.55)",
              color: "#fcd34d",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 800,
            }}
          >
            Year-End Dinner · Dec 19, 2026
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: "66px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            <span>Grow in Faith.&nbsp;</span>
            <span style={{ color: "#fbbf24" }}>Connect in Purpose.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "25px",
              color: "#cbd5e1",
              maxWidth: "940px",
              lineHeight: 1.45,
            }}
          >
            Bible studies, ministry events, Prayer Wall, anonymous Shoe Box
            Q&amp;A, and the End of Year Youth Dinner at Edge Water Court, Area
            47.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(148, 163, 184, 0.25)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94a3b8",
          }}
        >
          <span>Celebrating Treasured Moments</span>
          <span style={{ color: "#34d399", fontWeight: 700 }}>
            young-adults-six.vercel.app
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
