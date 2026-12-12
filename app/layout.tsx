import type { Metadata, Viewport } from "next";
import { TEMPLATES } from "@/lib/constants";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter/wght-italic.css";
import "@fontsource-variable/roboto";
import "@fontsource-variable/roboto/wght-italic.css";
import "@fontsource-variable/open-sans";
import "@fontsource-variable/open-sans/wght-italic.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/400-italic.css";
import "@fontsource/lato/700.css";
import "@fontsource/lato/700-italic.css";
import "@fontsource-variable/merriweather";
import "@fontsource-variable/merriweather/wght-italic.css";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/montserrat/wght-italic.css";
import "@fontsource-variable/eb-garamond";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "KriCV — Free CV Maker",
    template: "%s · KriCV",
  },
  description: `KriCV is a free CV maker for clean, fast, professional resumes. ${TEMPLATES.length} A4 templates, live preview, ATS keyword matching, PDF and Word export — all private in your browser.`,
  applicationName: "KriCV",
  keywords: [
    "free CV maker",
    "resume builder",
    "ATS resume",
    "CV templates",
    "PDF resume",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f8fb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
