import type { Metadata } from "next";
import { TEMPLATES } from "@/lib/constants";

export const SITE_NAME = "KriCV";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
export const SITE_DESCRIPTION = `KriCV is a free CV maker for clean, fast, professional resumes. ${TEMPLATES.length} templates, a true-to-size A4 or US Letter preview, PDF and Word import and export, ATS keyword matching — local by default.`;

export const OG_IMAGE = {
  url: "/og",
  width: 1200,
  height: 630,
  alt: "KriCV — a free, local-first CV maker with no account and no upload to KriCV.",
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const socialTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: socialTitle,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [
        {
          url: OG_IMAGE.url,
          alt: OG_IMAGE.alt,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
      ],
    },
  };
}
