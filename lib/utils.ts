import { richTextToPlain } from "@/lib/rich-text";
import type { ResumeDocument } from "@/lib/types";

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function uid(prefix = "id"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function splitLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function formatDateRange(start: string, end: string): string {
  const from = start.trim();
  const to = end.trim();
  if (from && to) return `${from} — ${to}`;
  return from || to;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "CV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function sanitizeSlug(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "my-resume";
}

export function normalizeUrl(value: string, scheme = "https"): string | null {
  const raw = value.trim();
  if (!raw) return null;

  // Never allow protocol-relative or executable URL schemes.
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) {
    return null;
  }

  const withScheme = /^https?:\/\//i.test(raw) ? raw : `${scheme}://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

export function displayUrl(value: string): string {
  return value.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function mailtoHref(email: string): string | null {
  const clean = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) ? `mailto:${clean}` : null;
}

export function telHref(phone: string): string | null {
  const clean = phone.replace(/[^\d+]/g, "");
  return clean ? `tel:${clean}` : null;
}

export function hexToRgba(hex: string, alpha: number): string {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/i.test(clean)) {
    return `rgba(189, 75, 44, ${alpha})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isLightColor(hex: string): boolean {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/i.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.65;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function filenameFor(document: ResumeDocument, extension: string): string {
  const name = document.personal.fullName.trim() || "My Resume";
  return `${name.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_")}_Resume.${extension}`;
}

export function resumeStrength(document: ResumeDocument): number {
  const { personal, sections } = document;
  const experience = sections.find((section) => section.kind === "experience");
  const education = sections.find((section) => section.kind === "education");
  const projects = sections.find((section) => section.kind === "projects");
  const skills = sections.find((section) => section.kind === "skills");

  const checks = [
    personal.fullName.trim().length > 1,
    personal.jobTitle.trim().length > 1,
    personal.email.trim().length > 3,
    personal.phone.trim().length > 4,
    personal.location.trim().length > 1,
    richTextToPlain(personal.summary).trim().length > 40,
    experience?.kind === "experience" &&
      experience.entries.some(
        (entry) => entry.title && richTextToPlain(entry.description).trim().length > 0,
      ),
    education?.kind === "education" && education.entries.some((entry) => entry.title),
    projects?.kind === "projects" && projects.entries.some((entry) => entry.title),
    skills?.kind === "skills" && skills.skills.filter((skill) => skill.name.trim()).length >= 3,
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function totalEntryCount(document: ResumeDocument): number {
  return document.sections.reduce((count, section) => {
    if (section.kind === "skills" || section.kind === "languages") {
      return count + section.skills.length;
    }
    if (section.kind === "custom") return count + (richTextToPlain(section.content).trim() ? 1 : 0);
    if ("entries" in section) return count + section.entries.length;
    return count;
  }, 0);
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i += 1) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
