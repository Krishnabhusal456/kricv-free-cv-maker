import type { StaticImageData } from "next/image";
import academic from "@/assets/templates/academic.webp";
import classicPro from "@/assets/templates/classic-pro.webp";
import classic from "@/assets/templates/classic.webp";
import creativeAccent from "@/assets/templates/creative-accent.webp";
import creative from "@/assets/templates/creative.webp";
import modernSidebar from "@/assets/templates/modern-sidebar.webp";
import modern from "@/assets/templates/modern.webp";
import type { TemplateId } from "@/lib/types";

/**
 * Static, build-time thumbnails for the landing page. Keeping these as image
 * imports means the marketing page never ships the CV renderer to the client.
 */
export const TEMPLATE_THUMBNAILS: Partial<Record<TemplateId, StaticImageData>> = {
  academic,
  classic,
  "classic-pro": classicPro,
  creative,
  "creative-accent": creativeAccent,
  modern,
  "modern-sidebar": modernSidebar,
};
