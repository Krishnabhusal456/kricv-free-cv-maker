import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { TEMPLATES } from "@/lib/constants";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT =
  "KriCV — a free, local-first CV maker with no account and no upload.";

const geist = await readFile(join(process.cwd(), "assets/og/Geist-Regular.ttf"));

function CvMock() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 372,
        height: 506,
        borderRadius: 10,
        background: "white",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        boxShadow: "0 35px 70px -28px rgba(15,23,42,0.35)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "30px 30px 20px",
          borderBottom: "3px solid #2563eb",
        }}
      >
        <span style={{ fontSize: 25, color: "#0f172a", letterSpacing: -1 }}>Alex Morgan</span>
        <span style={{ fontSize: 10, color: "#2563eb", letterSpacing: 2, marginTop: 4 }}>
          SENIOR PRODUCT DESIGNER
        </span>
        <span style={{ fontSize: 9, color: "#64748b", marginTop: 10 }}>
          alex.morgan@email.com · San Francisco, CA · alexmorgan.design
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", padding: "20px 30px", gap: 14 }}>
        {[
          { title: "Experience", lines: [130, 100, 115] },
          { title: "Selected projects", lines: [110, 95] },
          { title: "Skills", lines: [140, 80] },
          { title: "Education", lines: [105, 90] },
        ].map((section) => (
          <div key={section.title} style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 9, color: "#0f172a", letterSpacing: 1.5 }}>
              {section.title.toUpperCase()}
            </span>
            <div style={{ display: "flex", height: 1, background: "#e2e8f0", margin: "5px 0 7px" }} />
            {section.lines.map((width, index) => (
              <div
                key={`${section.title}-${width}-${index}`}
                style={{
                  display: "flex",
                  width,
                  height: 4,
                  borderRadius: 2,
                  background: index === 0 ? "#94a3b8" : "#e2e8f0",
                  marginTop: index === 0 ? 0 : 5,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function createOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f6f8fb",
          padding: "62px 64px",
          fontFamily: "Geist",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "#dbeafe",
            opacity: 0.8,
            top: -180,
            right: -100,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 360,
            height: 360,
            borderRadius: 999,
            background: "#e0e7ff",
            opacity: 0.65,
            bottom: -180,
            left: 380,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 610,
            height: "100%",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 50,
                height: 50,
                borderRadius: 12,
                background: "#0f172a",
                color: "white",
                fontSize: 29,
              }}
            >
              K
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 29, color: "#0f172a", letterSpacing: -1 }}>KriCV</span>
              <span style={{ fontSize: 11, color: "#64748b", letterSpacing: 3 }}>
                FREE CV MAKER
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 15, color: "#2563eb", letterSpacing: 3 }}>
              PRIVATE BY DEFAULT
            </span>
            <span
              style={{
                fontSize: 62,
                lineHeight: 1.03,
                color: "#0f172a",
                letterSpacing: -2.5,
                marginTop: 14,
              }}
            >
              A CV you’ll be proud to send.
            </span>
            <span
              style={{
                fontSize: 21,
                lineHeight: 1.5,
                color: "#475569",
                marginTop: 18,
                width: 540,
              }}
            >
              {TEMPLATES.length} templates. A true A4 preview. PDF and Word export. Free, private,
              and without an account.
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 15,
              color: "#334155",
            }}
          >
            <div style={{ display: "flex", width: 9, height: 9, borderRadius: 99, background: "#16a34a" }} />
            No account. No upload. Your CV never leaves your browser.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              display: "flex",
              transform: "rotate(7deg) translateX(44px)",
              opacity: 0.55,
            }}
          >
            <CvMock />
          </div>
          <div
            style={{
              position: "absolute",
              display: "flex",
              transform: "rotate(-6deg) translateX(-44px)",
              opacity: 0.75,
            }}
          >
            <CvMock />
          </div>
          <div style={{ display: "flex", position: "relative" }}>
            <CvMock />
          </div>

          <div
            style={{
              position: "absolute",
              right: -4,
              bottom: 64,
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "white",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "10px 14px",
              boxShadow: "0 16px 32px -20px rgba(15,23,42,0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 26,
                height: 26,
                borderRadius: 99,
                background: "#ecfdf5",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: "#15803d",
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 11, color: "#0f172a" }}>ATS keyword check</span>
              <span style={{ fontSize: 9, color: "#64748b" }}>See the gaps before you apply</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: "Geist", data: geist, weight: 400, style: "normal" }],
    },
  );
}
