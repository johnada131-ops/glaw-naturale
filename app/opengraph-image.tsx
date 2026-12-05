import { ImageResponse } from "next/og";

export const alt = "GLAW Naturale — Natural drinks for healthier living";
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
          padding: "72px",
          background:
            "linear-gradient(125deg, #061B3A 0%, #0B2D59 62%, #123D70 100%)",
          color: "#FFFFFF",
          fontFamily: "Arial, sans-serif",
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
              width: "18px",
              height: "58px",
              borderRadius: "10px",
              background: "#E63946",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "30px",
              fontWeight: 700,
              letterSpacing: "1px",
            }}
          >
            GLAW NATURALE
            <span
              style={{
                marginTop: "8px",
                color: "#C8D7EA",
                fontSize: "16px",
                fontWeight: 500,
                letterSpacing: "4px",
              }}
            >
              NATURAL DRINKS
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: "900px",
          }}
        >
          <div
            style={{
              color: "#F6A3AA",
              fontSize: "22px",
              fontWeight: 700,
              letterSpacing: "5px",
              marginBottom: "22px",
            }}
          >
            WHERE HEALTH MEETS CONVENIENCE
          </div>
          <div
            style={{
              fontSize: "66px",
              lineHeight: 1.12,
              fontWeight: 700,
              letterSpacing: "-2px",
            }}
          >
            Nature meets
            <br />
            your glass.
          </div>
          <div
            style={{
              marginTop: "26px",
              color: "#D7E3F1",
              fontSize: "25px",
              lineHeight: 1.4,
            }}
          >
            Fruit juices, vegetable juices and tigernut milk.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.25)",
            paddingTop: "22px",
            color: "#D7E3F1",
            fontSize: "19px",
          }}
        >
          <span>Port Harcourt, Nigeria</span>
          <span>www.glawnaturale.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
