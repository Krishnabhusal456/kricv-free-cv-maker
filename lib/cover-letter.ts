import { normalizeFontId } from "@/lib/fonts";
import { richTextToPlain } from "@/lib/rich-text";
import { splitLines, uid } from "@/lib/utils";
import type { FontId, ResumeDocument, ResumeEntry, ResumeSection } from "@/lib/types";

export type CoverLetterTemplateId =
  | "modern"
  | "classic"
  | "professional"
  | "creative"
  | "student"
  | "classic-formal"
  | "modern-header"
  | "executive"
  | "professional-sidebar"
  | "minimal"
  | "corporate"
  | "creative-accent"
  | "academic"
  | "bold-contemporary"
  | "compact";

export type CoverLetterTemplateCategory =
  | "Modern"
  | "Classic"
  | "Professional"
  | "Executive"
  | "Corporate"
  | "Creative"
  | "Minimal"
  | "Academic"
  | "Bold"
  | "Compact"
  | "Student";

export type CoverLetterAlignment = "left" | "justify";

export type CoverLetterDateFormat =
  | "Month D, YYYY"
  | "D Month YYYY"
  | "MM/DD/YYYY"
  | "DD/MM/YYYY"
  | "YYYY-MM-DD"
  | "Month YYYY";

export type LetterTone = "professional" | "formal" | "friendly" | "confident" | "enthusiastic";

export type LetterParagraphKey = "opening" | "qualifications" | "value" | "closing";

export interface CoverLetterPersonal {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
}

export interface CoverLetterRecipient {
  hiringManager: string;
  company: string;
  companyAddress: string;
}

export interface CoverLetterJob {
  jobTitle: string;
  jobDescription: string;
  jobSource: string;
}

export interface CoverLetterBackground {
  education: string;
  experience: string;
  skills: string;
  projects: string;
  achievements: string;
  motivation: string;
}

export interface CoverLetterDraft {
  greeting: string;
  opening: string;
  qualifications: string;
  value: string;
  closing: string;
  signoff: string;
}

export interface CoverLetterDesign {
  template: CoverLetterTemplateId;
  fontFamily: FontId;
  fontSize: number;
  textColor: string;
  lineHeight: number;
  pageMargin: number;
  paragraphSpacing: number;
  dateFormat: CoverLetterDateFormat;
  alignment: CoverLetterAlignment;
}

export interface CoverLetterData {
  personal: CoverLetterPersonal;
  recipient: CoverLetterRecipient;
  job: CoverLetterJob;
  background: CoverLetterBackground;
  draft: CoverLetterDraft;
  draftEdited: boolean;
  date: string;
  design: CoverLetterDesign;
}

export interface CoverLetterRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  autoName: boolean;
  letter: CoverLetterData;
}

export interface CoverLetterLibrary {
  version: 1;
  activeId: string;
  letters: CoverLetterRecord[];
}

export interface CoverLetterTemplateDefinition {
  id: CoverLetterTemplateId;
  name: string;
  description: string;
  category: CoverLetterTemplateCategory;
  accent: string;
  accentSoft: string;
}

export const COVER_LETTER_STORAGE_KEY = "kricv:cover-letters:v1";
export const COVER_LETTER_PAGE_WIDTH = 794;
export const COVER_LETTER_PAGE_HEIGHT = 1123;

export const COVER_LETTER_TEMPLATES: CoverLetterTemplateDefinition[] = [
  {
    id: "modern",
    name: "Modern",
    description: "A crisp split header, generous air, and a restrained accent rule.",
    category: "Modern",
    accent: "#2563eb",
    accentSoft: "#eff6ff",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Centred contact details, traditional serifs, and formal rules.",
    category: "Classic",
    accent: "#7c2d12",
    accentSoft: "#fdf6ef",
  },
  {
    id: "professional",
    name: "Professional",
    description: "A confident navy masthead with structured recipient details.",
    category: "Professional",
    accent: "#0f172a",
    accentSoft: "#f1f5f9",
  },
  {
    id: "creative",
    name: "Creative",
    description: "A tinted side rail, monogram, and editorial two-column rhythm.",
    category: "Creative",
    accent: "#0f766e",
    accentSoft: "#f0fdfa",
  },
  {
    id: "student",
    name: "Student",
    description: "A bright, compact header made for early-career applications.",
    category: "Student",
    accent: "#1d4ed8",
    accentSoft: "#eef2ff",
  },
  {
    id: "classic-formal",
    name: "Classic Formal",
    description: "Centred serif letterhead, double rules, and timeless formal detailing.",
    category: "Classic",
    accent: "#1f3a5f",
    accentSoft: "#eef2f7",
  },
  {
    id: "modern-header",
    name: "Modern Header",
    description: "A full-width colour band with crisp, right-aligned contact details.",
    category: "Modern",
    accent: "#4f46e5",
    accentSoft: "#eef2ff",
  },
  {
    id: "executive",
    name: "Executive",
    description: "A monogrammed letterhead with restrained authority and a fine rule.",
    category: "Executive",
    accent: "#7f1d1d",
    accentSoft: "#fef2f2",
  },
  {
    id: "professional-sidebar",
    name: "Professional Sidebar",
    description: "A deep colour rail holding your details beside a focused letter column.",
    category: "Professional",
    accent: "#0e7490",
    accentSoft: "#ecfeff",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Quiet typography, a single hairline, and nothing that does not earn its place.",
    category: "Minimal",
    accent: "#111827",
    accentSoft: "#f9fafb",
  },
  {
    id: "corporate",
    name: "Corporate",
    description: "Structured mark, clean contact block, and a confident business rule.",
    category: "Corporate",
    accent: "#1e40af",
    accentSoft: "#eff6ff",
  },
  {
    id: "creative-accent",
    name: "Creative Accent",
    description: "A soft tinted panel and bold side bar with editorial personality.",
    category: "Creative",
    accent: "#c2410c",
    accentSoft: "#fff7ed",
  },
  {
    id: "academic",
    name: "Academic",
    description: "Scholarly small caps, centred contact lines, and traditional double rules.",
    category: "Academic",
    accent: "#4c1d95",
    accentSoft: "#f5f3ff",
  },
  {
    id: "bold-contemporary",
    name: "Bold Contemporary",
    description: "Oversized type and a dark masthead for a memorable first impression.",
    category: "Bold",
    accent: "#be123c",
    accentSoft: "#fff1f2",
  },
  {
    id: "compact",
    name: "Compact One-Page",
    description: "A tight, efficient frame designed to keep short letters on a single page.",
    category: "Compact",
    accent: "#334155",
    accentSoft: "#f1f5f9",
  },
];

export const COVER_LETTER_TEMPLATE_CATEGORIES: CoverLetterTemplateCategory[] = [
  "Modern",
  "Classic",
  "Professional",
  "Executive",
  "Corporate",
  "Creative",
  "Minimal",
  "Academic",
  "Bold",
  "Compact",
  "Student",
];

export const COVER_LETTER_TEMPLATE_MAP: Record<
  CoverLetterTemplateId,
  CoverLetterTemplateDefinition
> = COVER_LETTER_TEMPLATES.reduce(
  (acc, template) => {
    acc[template.id] = template;
    return acc;
  },
  {} as Record<CoverLetterTemplateId, CoverLetterTemplateDefinition>,
);

export const COVER_LETTER_FONT_IDS: FontId[] = [
  "inter",
  "lato",
  "open-sans",
  "montserrat",
  "georgia",
  "garamond",
  "merriweather",
  "times-new-roman",
];

export const COVER_LETTER_DATE_FORMATS: Array<{
  value: CoverLetterDateFormat;
  label: string;
}> = [
  { value: "Month D, YYYY", label: "Month D, YYYY" },
  { value: "D Month YYYY", label: "D Month YYYY" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
  { value: "Month YYYY", label: "Month YYYY" },
];

export const TONE_OPTIONS: Array<{ value: LetterTone; label: string }> = [
  { value: "professional", label: "Professional" },
  { value: "formal", label: "Formal" },
  { value: "friendly", label: "Friendly" },
  { value: "confident", label: "Confident" },
  { value: "enthusiastic", label: "Enthusiastic" },
];

export const PARAGRAPH_LABELS: Record<LetterParagraphKey, string> = {
  opening: "Opening",
  qualifications: "Qualifications",
  value: "Value you bring",
  closing: "Closing",
};

export const DEFAULT_LETTER_DESIGN: CoverLetterDesign = {
  template: "modern",
  fontFamily: "inter",
  fontSize: 10.5,
  textColor: "#1f2937",
  lineHeight: 1.5,
  pageMargin: 1,
  paragraphSpacing: 10,
  dateFormat: "Month D, YYYY",
  alignment: "left",
};

export const EMPTY_LETTER_DRAFT: CoverLetterDraft = {
  greeting: "",
  opening: "",
  qualifications: "",
  value: "",
  closing: "",
  signoff: "Sincerely,",
};

const TEXT_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function parseLetterDate(value: string): Date {
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (!Number.isNaN(date.getTime())) return date;
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function normalizeDateInput(value: unknown): string {
  const raw = text(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    ) {
      return raw;
    }
  }
  return todayIso();
}

export function formatLetterDate(value: string, format: CoverLetterDateFormat): string {
  const date = parseLetterDate(value);
  const month = MONTHS[date.getMonth()];
  const shortMonth = month.slice(0, 3);
  const day = date.getDate();
  const year = date.getFullYear();

  switch (format) {
    case "D Month YYYY":
      return `${day} ${month} ${year}`;
    case "MM/DD/YYYY":
      return `${pad(date.getMonth() + 1)}/${pad(day)}/${year}`;
    case "DD/MM/YYYY":
      return `${pad(day)}/${pad(date.getMonth() + 1)}/${year}`;
    case "YYYY-MM-DD":
      return `${year}-${pad(date.getMonth() + 1)}-${pad(day)}`;
    case "Month YYYY":
      return `${month} ${year}`;
    case "Month D, YYYY":
    default:
      return `${month} ${day}, ${year}`;
  }
}

export function formatDateExample(value: string, format: CoverLetterDateFormat): string {
  return formatLetterDate(value, format);
}

function emptyPersonal(): CoverLetterPersonal {
  return { fullName: "", email: "", phone: "", location: "", linkedin: "", portfolio: "" };
}

function emptyRecipient(): CoverLetterRecipient {
  return { hiringManager: "", company: "", companyAddress: "" };
}

function emptyJob(): CoverLetterJob {
  return { jobTitle: "", jobDescription: "", jobSource: "" };
}

function emptyBackground(): CoverLetterBackground {
  return {
    education: "",
    experience: "",
    skills: "",
    projects: "",
    achievements: "",
    motivation: "",
  };
}

export function emptyLetterData(): CoverLetterData {
  return {
    personal: emptyPersonal(),
    recipient: emptyRecipient(),
    job: emptyJob(),
    background: emptyBackground(),
    draft: { ...EMPTY_LETTER_DRAFT },
    draftEdited: false,
    date: todayIso(),
    design: { ...DEFAULT_LETTER_DESIGN },
  };
}

function normalizePersonal(raw: unknown): CoverLetterPersonal {
  const record = isRecord(raw) ? raw : {};
  return {
    fullName: text(record.fullName),
    email: text(record.email),
    phone: text(record.phone),
    location: text(record.location),
    linkedin: text(record.linkedin),
    portfolio: text(record.portfolio),
  };
}

function normalizeRecipient(raw: unknown): CoverLetterRecipient {
  const record = isRecord(raw) ? raw : {};
  return {
    hiringManager: text(record.hiringManager),
    company: text(record.company),
    companyAddress: text(record.companyAddress),
  };
}

function normalizeJob(raw: unknown): CoverLetterJob {
  const record = isRecord(raw) ? raw : {};
  return {
    jobTitle: text(record.jobTitle),
    jobDescription: text(record.jobDescription),
    jobSource: text(record.jobSource),
  };
}

function normalizeBackground(raw: unknown): CoverLetterBackground {
  const record = isRecord(raw) ? raw : {};
  return {
    education: text(record.education),
    experience: text(record.experience),
    skills: text(record.skills),
    projects: text(record.projects),
    achievements: text(record.achievements),
    motivation: text(record.motivation),
  };
}

function normalizeDraft(raw: unknown): CoverLetterDraft {
  const record = isRecord(raw) ? raw : {};
  return {
    greeting: text(record.greeting),
    opening: text(record.opening),
    qualifications: text(record.qualifications),
    value: text(record.value),
    closing: text(record.closing),
    signoff: text(record.signoff) || EMPTY_LETTER_DRAFT.signoff,
  };
}

export function normalizeLetterDesign(raw: unknown): CoverLetterDesign {
  const record = isRecord(raw) ? raw : {};
  const template = COVER_LETTER_TEMPLATES.some((item) => item.id === record.template)
    ? (record.template as CoverLetterTemplateId)
    : DEFAULT_LETTER_DESIGN.template;
  const dateFormat = COVER_LETTER_DATE_FORMATS.some((item) => item.value === record.dateFormat)
    ? (record.dateFormat as CoverLetterDateFormat)
    : DEFAULT_LETTER_DESIGN.dateFormat;
  const color = text(record.textColor).trim();
  return {
    template,
    fontFamily: normalizeFontId(record.fontFamily),
    fontSize: clampNumber(record.fontSize, DEFAULT_LETTER_DESIGN.fontSize, 9, 13),
    textColor: TEXT_COLOR_PATTERN.test(color) ? color : DEFAULT_LETTER_DESIGN.textColor,
    lineHeight: clampNumber(record.lineHeight, DEFAULT_LETTER_DESIGN.lineHeight, 1.2, 1.9),
    pageMargin: clampNumber(record.pageMargin, DEFAULT_LETTER_DESIGN.pageMargin, 0.5, 1.5),
    paragraphSpacing: clampNumber(
      record.paragraphSpacing,
      DEFAULT_LETTER_DESIGN.paragraphSpacing,
      0,
      24,
    ),
    dateFormat,
    alignment: record.alignment === "justify" ? "justify" : "left",
  };
}

export function normalizeCoverLetter(raw: unknown): CoverLetterData | null {
  if (!isRecord(raw)) return null;
  return {
    personal: normalizePersonal(raw.personal),
    recipient: normalizeRecipient(raw.recipient),
    job: normalizeJob(raw.job),
    background: normalizeBackground(raw.background),
    draft: normalizeDraft(raw.draft),
    draftEdited: bool(raw.draftEdited, false),
    date: normalizeDateInput(raw.date),
    design: normalizeLetterDesign(raw.design),
  };
}

export function cloneCoverLetter(letter: CoverLetterData): CoverLetterData {
  return JSON.parse(JSON.stringify(letter)) as CoverLetterData;
}

export function coverLetterRecordName(letter: CoverLetterData): string {
  const person = letter.personal.fullName.trim();
  const company = letter.recipient.company.trim();
  if (person && company) return `${person} — ${company}`;
  if (person) return `${person} — Cover letter`;
  if (company) return `Cover letter — ${company}`;
  return "Untitled cover letter";
}

export function createCoverLetterRecord(
  letter: CoverLetterData,
  name?: string,
  options?: { id?: string; autoName?: boolean },
): CoverLetterRecord {
  const now = new Date().toISOString();
  return {
    id: options?.id ?? uid("letter"),
    name: name?.trim() || coverLetterRecordName(letter),
    createdAt: now,
    updatedAt: now,
    autoName: options?.autoName ?? true,
    letter: cloneCoverLetter(letter),
  };
}

export function createBlankCoverLetter(): CoverLetterRecord {
  return createCoverLetterRecord(emptyLetterData(), "Untitled cover letter");
}

export function createSampleCoverLetter(): CoverLetterRecord {
  const letter: CoverLetterData = {
    personal: {
      fullName: "Alex Morgan",
      email: "alex.morgan@email.com",
      phone: "+1 (415) 555-0138",
      location: "San Francisco, CA",
      linkedin: "linkedin.com/in/alexmorgan",
      portfolio: "alexmorgan.design",
    },
    recipient: {
      hiringManager: "Priya Raman",
      company: "Northstar Labs",
      companyAddress: "475 Brannan Street\nSan Francisco, CA 94107",
    },
    job: {
      jobTitle: "Senior Product Designer",
      jobSource: "the Northstar careers page",
      jobDescription:
        "We are looking for a Senior Product Designer to lead end-to-end product design for our analytics platform. The ideal candidate will bring strong systems thinking, partner closely with product and engineering, and help our team scale a shared design system across web and mobile.",
    },
    background: {
      education:
        "I completed a BFA in Interaction Design at California College of the Arts (2015–2019), graduating with honors and a concentration in human-centered design.",
      experience:
        "I have worked as a Senior Product Designer at Northstar Labs since 2022, where I led end-to-end design for the analytics platform and built a six-person design system team. Before that, I was a Product Designer at Haven Studio, designing the core booking experience for a marketplace serving more than 40,000 monthly customers.",
      skills:
        "product strategy, design systems, interaction design, user research, prototyping, and Figma",
      projects:
        "I designed Atlas, a multi-brand design system used by 30 designers and engineers, and Sidewalk, a neighborhood accessibility map that helps residents report and find step-free routes.",
      achievements:
        "I received the 2024 Northstar Design Excellence Award and completed the Google UX Design Certificate.",
      motivation:
        "The role brings together the systems thinking and hands-on product work I want to do next.",
    },
    draft: { ...EMPTY_LETTER_DRAFT },
    draftEdited: false,
    date: todayIso(),
    design: { ...DEFAULT_LETTER_DESIGN },
  };
  return createCoverLetterRecord(letter, "Alex Morgan — Northstar Labs", {
    id: "letter-sample",
  });
}

export function fallbackCoverLetterLibrary(): CoverLetterLibrary {
  const sample = createSampleCoverLetter();
  return { version: 1, activeId: sample.id, letters: [sample] };
}

function normalizeLetterRecord(raw: unknown): CoverLetterRecord | null {
  if (!isRecord(raw)) return null;
  const letter = normalizeCoverLetter(raw.letter);
  if (!letter) return null;
  const now = new Date().toISOString();
  return {
    id: text(raw.id) || uid("letter"),
    name: text(raw.name).trim() || coverLetterRecordName(letter),
    createdAt: text(raw.createdAt) || now,
    updatedAt: text(raw.updatedAt) || now,
    autoName: bool(raw.autoName, false),
    letter,
  };
}

export function normalizeCoverLetterLibrary(raw: unknown): CoverLetterLibrary | null {
  if (!isRecord(raw) || !Array.isArray(raw.letters)) return null;
  const letters = raw.letters
    .map(normalizeLetterRecord)
    .filter((letter): letter is CoverLetterRecord => letter !== null);
  if (!letters.length) return null;
  const activeId = text(raw.activeId);
  return {
    version: 1,
    activeId: letters.some((letter) => letter.id === activeId) ? activeId : letters[0].id,
    letters,
  };
}

export function loadCoverLetterLibrary(): CoverLetterLibrary {
  if (typeof window === "undefined") return fallbackCoverLetterLibrary();
  try {
    const raw = window.localStorage.getItem(COVER_LETTER_STORAGE_KEY);
    if (raw) {
      const normalized = normalizeCoverLetterLibrary(JSON.parse(raw));
      if (normalized) return normalized;
    }
  } catch {
    // A malformed local value should never block the maker.
  }
  return fallbackCoverLetterLibrary();
}

export function saveCoverLetterLibrary(library: CoverLetterLibrary): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(COVER_LETTER_STORAGE_KEY, JSON.stringify(library));
    return true;
  } catch {
    return false;
  }
}

export function hasLetterBasics(letter: CoverLetterData): boolean {
  return Boolean(
    letter.personal.fullName.trim() ||
      letter.job.jobTitle.trim() ||
      letter.recipient.company.trim(),
  );
}

export function hasBackgroundDetails(letter: CoverLetterData): boolean {
  return [
    letter.background.education,
    letter.background.experience,
    letter.background.skills,
    letter.background.projects,
    letter.background.achievements,
    letter.background.motivation,
  ].some((value) => value.trim().length > 0);
}

export function validateLetterStep(letter: CoverLetterData, step: number): string | null {
  if (step === 0) {
    if (!letter.personal.fullName.trim()) return "Add your full name before continuing.";
    const email = letter.personal.email.trim();
    if (!email) return "Add your email address so the letter has a contact route.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "That email address does not look complete.";
    }
  }
  if (step === 1 && !letter.recipient.company.trim()) {
    return "Add the company name so the letter is addressed to the right team.";
  }
  if (step === 2 && !letter.job.jobTitle.trim()) {
    return "Add the job title you are applying for.";
  }
  if (step === 3 && !hasBackgroundDetails(letter)) {
    return "Add at least one background detail — education, experience, skills, a project, or an achievement.";
  }
  return null;
}

function visibleSection(document: ResumeDocument, kinds: string[]): ResumeSection | null {
  return (
    document.sections.find(
      (section) => section.visible && kinds.includes(section.kind),
    ) ?? null
  );
}

function plain(value: string): string {
  return richTextToPlain(value).replace(/\s+/g, " ").trim();
}

function withPeriod(value: string): string {
  const clean = value.trim();
  if (!clean) return "";
  return /[.!?]$/.test(clean) ? clean : `${clean}.`;
}

function dateSpan(entry: ResumeEntry): string {
  const start = entry.startDate.trim();
  const end = entry.endDate.trim();
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

function entryBase(entry: ResumeEntry): string {
  const parts = [entry.title.trim(), entry.subtitle.trim()].filter(Boolean);
  return parts.join(" at ");
}

function entryHighlights(entry: ResumeEntry, limit = 2): string {
  return splitLines(plain(entry.description))
    .slice(0, limit)
    .map(withPeriod)
    .join(" ");
}

function educationLine(entry: ResumeEntry): string {
  const title = entry.title.trim();
  const school = entry.subtitle.trim();
  const span = dateSpan(entry);
  const details = entryHighlights(entry, 1);
  const lead = [title, school ? `at ${school}` : ""].filter(Boolean).join(" ");
  const years = span ? ` (${span})` : "";
  if (!lead && !details) return "";
  if (!lead) return details;
  return withPeriod(`I completed ${lead}${years}${details ? `. ${details}` : ""}`);
}

function experienceLine(entry: ResumeEntry): string {
  const role = entryBase(entry);
  const span = dateSpan(entry);
  const details = entryHighlights(entry, 2);
  if (!role && !details) return "";
  if (!role) return details;
  return withPeriod(
    `I worked as ${role}${span ? ` (${span})` : ""}${details ? `. ${details}` : ""}`,
  );
}

function projectLine(entry: ResumeEntry): string {
  const title = entry.title.trim();
  const stack = entry.subtitle.trim();
  const details = entryHighlights(entry, 1);
  if (!title && !details) return "";
  if (!title) return details;
  return withPeriod(
    `I developed ${title}${stack ? ` using ${stack}` : ""}${details ? `. ${details}` : ""}`,
  );
}

function awardLine(entry: ResumeEntry, kind: string): string {
  const title = entry.title.trim();
  const issuer = entry.subtitle.trim();
  if (!title) return "";
  const verb = kind === "awards" ? "I received" : "I completed";
  return withPeriod(`${verb} ${title}${issuer ? ` from ${issuer}` : ""}`);
}

function joinNatural(values: string[]): string {
  const clean = values.map((value) => value.trim()).filter(Boolean);
  if (clean.length <= 1) return clean[0] ?? "";
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")}, and ${clean[clean.length - 1]}`;
}

export function importCoverLetterFromResume(document: ResumeDocument): {
  personal: CoverLetterPersonal;
  background: CoverLetterBackground;
} {
  const educationSection = visibleSection(document, ["education"]);
  const experienceSection = visibleSection(document, ["experience"]);
  const projectsSection = visibleSection(document, ["projects"]);
  const skillsSection = visibleSection(document, ["skills"]);
  const languagesSection = visibleSection(document, ["languages"]);
  const awardsSection = visibleSection(document, ["awards"]);
  const certificationsSection = visibleSection(document, ["certifications"]);
  const publicationsSection = visibleSection(document, ["publications"]);

  const education =
    educationSection && "entries" in educationSection
      ? educationSection.entries
          .filter((entry) => entry.title.trim() || entry.subtitle.trim())
          .slice(0, 2)
          .map(educationLine)
          .filter(Boolean)
          .join(" ")
      : "";

  const experience =
    experienceSection && "entries" in experienceSection
      ? experienceSection.entries
          .filter((entry) => entry.title.trim() || entry.subtitle.trim())
          .slice(0, 2)
          .map(experienceLine)
          .filter(Boolean)
          .join(" ")
      : "";

  const skills = [
    ...(skillsSection && "skills" in skillsSection
      ? skillsSection.skills.map((skill) => skill.name.trim())
      : []),
    ...(languagesSection && "skills" in languagesSection
      ? languagesSection.skills.map((skill) => skill.name.trim())
      : []),
  ]
    .filter(Boolean)
    .filter((value, index, list) => list.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
    .slice(0, 18);

  const projects =
    projectsSection && "entries" in projectsSection
      ? projectsSection.entries
          .filter((entry) => entry.title.trim())
          .slice(0, 2)
          .map(projectLine)
          .filter(Boolean)
          .join(" ")
      : "";

  const achievements = [
    ...(awardsSection && "entries" in awardsSection
      ? awardsSection.entries
          .filter((entry) => entry.title.trim())
          .slice(0, 2)
          .map((entry) => awardLine(entry, "awards"))
      : []),
    ...(certificationsSection && "entries" in certificationsSection
      ? certificationsSection.entries
          .filter((entry) => entry.title.trim())
          .slice(0, 2)
          .map((entry) => awardLine(entry, "certifications"))
      : []),
    ...(publicationsSection && "entries" in publicationsSection
      ? publicationsSection.entries
          .filter((entry) => entry.title.trim())
          .slice(0, 1)
          .map((entry) => withPeriod(`I published ${entry.title.trim()}`))
      : []),
  ]
    .filter(Boolean)
    .join(" ");

  return {
    personal: {
      fullName: document.personal.fullName.trim(),
      email: document.personal.email.trim(),
      phone: document.personal.phone.trim(),
      location: document.personal.location.trim(),
      linkedin: document.personal.linkedin.trim(),
      portfolio: (document.personal.website || document.personal.github).trim(),
    },
    background: {
      education,
      experience,
      skills: joinNatural(skills),
      projects,
      achievements,
      motivation: "",
    },
  };
}

export function coverLetterContactLine(letter: CoverLetterData): string {
  return [
    letter.personal.email.trim(),
    letter.personal.phone.trim(),
    letter.personal.location.trim(),
    letter.personal.linkedin.trim(),
    letter.personal.portfolio.trim(),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function coverLetterFilename(letter: CoverLetterData, extension: string): string {
  const name = letter.personal.fullName.trim() || "My";
  const company = letter.recipient.company.trim();
  const stem = company ? `${name}_${company}` : `${name}`;
  return `${stem.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_")}_Cover_Letter.${extension}`;
}
