import { DEFAULT_DESIGN, LIMITS, TEMPLATES } from "@/lib/constants";
import { cloneDocument, DEFAULT_DOCUMENT } from "@/lib/defaults";
import { normalizeFormatSettings } from "@/lib/format";
import { normalizeFontId } from "@/lib/fonts";
import { PROFICIENCY_DISPLAYS } from "@/lib/proficiency";
import type {
  CustomSection,
  DesignSettings,
  EntriesSection,
  HeaderPreference,
  HeadingCase,
  LayoutPreference,
  PersonalInfo,
  PhotoPreference,
  ProficiencyDisplay,
  ResumeDocument,
  ResumeEntry,
  ResumeLibrary,
  ResumeRecord,
  ResumeSection,
  ResumeSkill,
  SectionKind,
  SkillsSection,
  TemplateId,
} from "@/lib/types";
import { clamp, sanitizeSlug, uid } from "@/lib/utils";

export const STORAGE_KEY = "vitae:resume:v1";
export const LIBRARY_KEY = "vitae:library:v1";
export const PUBLISH_PREFIX = "vitae:published:v1:";
export const CORRUPT_BACKUP_PREFIX = "vitae:corrupt-backup:v1:";

export type StorageFailureReason = "quota" | "unavailable" | "unknown";

export interface StorageSaveResult {
  ok: boolean;
  reason?: StorageFailureReason;
  message?: string;
}

export type LibrarySource = "library" | "legacy" | "sample";

export interface LibraryLoadResult {
  library: ResumeLibrary;
  source: LibrarySource;
  recovered: boolean;
  corruptBackupKey: string | null;
}

export interface LibraryBackupFile {
  kind: "kricv-library";
  version: 1;
  exportedAt: string;
  activeId: string;
  records: ResumeRecord[];
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function color(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function numberInRange(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === "number" ? clamp(value, min, max) : fallback;
}

function oneOf<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

const SECTION_KINDS: SectionKind[] = [
  "experience",
  "education",
  "projects",
  "certifications",
  "awards",
  "volunteer",
  "publications",
  "references",
  "skills",
  "languages",
  "custom",
];

function normalizeEntry(raw: unknown): ResumeEntry {
  const record = isRecord(raw) ? raw : {};
  return {
    id: text(record.id) || uid("entry"),
    title: text(record.title),
    subtitle: text(record.subtitle),
    location: text(record.location),
    startDate: text(record.startDate),
    endDate: text(record.endDate),
    url: text(record.url),
    description: text(record.description),
  };
}

function normalizeSkill(raw: unknown): ResumeSkill {
  const record = isRecord(raw) ? raw : {};
  return {
    id: text(record.id) || uid("skill"),
    name: text(record.name),
    level: Math.round(numberInRange(record.level, 3, 1, 5)),
    display: oneOf<ProficiencyDisplay>(record.display, PROFICIENCY_DISPLAYS, "auto"),
    description: text(record.description),
    category: text(record.category),
  };
}

function uniqueId(id: string, seen: Set<string>): string {
  let next = id;
  let suffix = 2;
  while (seen.has(next)) {
    next = `${id}-${suffix}`;
    suffix += 1;
  }
  seen.add(next);
  return next;
}

function normalizeSection(raw: unknown, seen: Set<string>): ResumeSection | null {
  if (!isRecord(raw)) return null;
  const kind = SECTION_KINDS.includes(raw.kind as SectionKind) ? (raw.kind as SectionKind) : null;
  if (!kind) return null;

  const base = {
    id: uniqueId(text(raw.id) || uid("section"), seen),
    kind,
    title: text(raw.title) || (kind === "custom" ? "Custom section" : "Untitled section"),
    visible: raw.visible !== false,
  };

  if (kind === "skills" || kind === "languages") {
    const values = Array.isArray(raw.skills) ? raw.skills : [];
    const section: SkillsSection = {
      ...(base as SkillsSection),
      kind,
      display: oneOf<ProficiencyDisplay>(raw.display, PROFICIENCY_DISPLAYS, "auto"),
      skills: values.map(normalizeSkill),
    };
    return section;
  }

  if (kind === "custom") {
    const section: CustomSection = {
      ...(base as CustomSection),
      kind: "custom",
      content: text(raw.content),
    };
    return section;
  }

  const values = Array.isArray(raw.entries) ? raw.entries : [];
  const section: EntriesSection = {
    ...(base as EntriesSection),
    kind,
    entries: values.map(normalizeEntry),
  };
  return section;
}

function normalizePhoto(value: unknown): string {
  if (typeof value !== "string") return "";
  if (!value.startsWith("data:image/")) return "";
  // A resized profile photo should stay well under this; protects localStorage.
  return value.length <= 1_500_000 ? value : "";
}

function normalizeDesign(raw: unknown): DesignSettings {
  const record = isRecord(raw) ? raw : {};
  return {
    fontFamily: normalizeFontId(record.fontFamily),
    fontSize: numberInRange(
      record.fontSize,
      DEFAULT_DESIGN.fontSize,
      LIMITS.fontSize.min,
      LIMITS.fontSize.max,
    ),
    lineHeight: numberInRange(
      record.lineHeight,
      DEFAULT_DESIGN.lineHeight,
      LIMITS.lineHeight.min,
      LIMITS.lineHeight.max,
    ),
    letterSpacing: numberInRange(
      record.letterSpacing,
      DEFAULT_DESIGN.letterSpacing,
      LIMITS.letterSpacing.min,
      LIMITS.letterSpacing.max,
    ),
    textColor: color(record.textColor, DEFAULT_DESIGN.textColor),
    backgroundColor: color(record.backgroundColor, DEFAULT_DESIGN.backgroundColor),
    accentColor: color(record.accentColor, DEFAULT_DESIGN.accentColor),
    secondaryColor: color(record.secondaryColor, DEFAULT_DESIGN.secondaryColor),
    pageMargin: numberInRange(
      record.pageMargin,
      DEFAULT_DESIGN.pageMargin,
      LIMITS.pageMargin.min,
      LIMITS.pageMargin.max,
    ),
    sectionSpacing: numberInRange(
      record.sectionSpacing,
      DEFAULT_DESIGN.sectionSpacing,
      LIMITS.sectionSpacing.min,
      LIMITS.sectionSpacing.max,
    ),
    contentSpacing: numberInRange(
      record.contentSpacing,
      DEFAULT_DESIGN.contentSpacing,
      LIMITS.contentSpacing.min,
      LIMITS.contentSpacing.max,
    ),
    layout: oneOf<LayoutPreference>(
      record.layout,
      ["auto", "single", "sidebar"] as const,
      DEFAULT_DESIGN.layout,
    ),
    headerStyle: oneOf<HeaderPreference>(
      record.headerStyle,
      ["auto", "left", "center", "banner"] as const,
      DEFAULT_DESIGN.headerStyle,
    ),
    headingCase: oneOf<HeadingCase>(
      record.headingCase,
      ["upper", "title"] as const,
      DEFAULT_DESIGN.headingCase,
    ),
    photoPosition: oneOf<PhotoPreference>(
      record.photoPosition,
      ["auto", "left", "right", "hidden"] as const,
      DEFAULT_DESIGN.photoPosition,
    ),
  };
}

function normalizePersonal(raw: unknown): PersonalInfo {
  const record = isRecord(raw) ? raw : {};
  return {
    fullName: text(record.fullName),
    jobTitle: text(record.jobTitle),
    email: text(record.email),
    phone: text(record.phone),
    location: text(record.location),
    website: text(record.website),
    linkedin: text(record.linkedin),
    github: text(record.github),
    photo: normalizePhoto(record.photo),
    summary: text(record.summary),
  };
}

export function normalizeDocument(value: unknown): ResumeDocument | null {
  if (!isRecord(value) || !isRecord(value.personal) || !Array.isArray(value.sections)) {
    return null;
  }

  const seen = new Set<string>();
  const sections = value.sections
    .map((section) => normalizeSection(section, seen))
    .filter((section): section is ResumeSection => section !== null);

  const template = TEMPLATES.some((item) => item.id === value.template)
    ? (value.template as TemplateId)
    : "modern";

  const meta = isRecord(value.meta) ? value.meta : {};

  return {
    version: 1,
    template,
    meta: {
      slug: sanitizeSlug(text(meta.slug) || "my-resume"),
    },
    personal: normalizePersonal(value.personal),
    sections,
    design: normalizeDesign(value.design),
    format: normalizeFormatSettings(value.format),
  };
}

function recordName(document: ResumeDocument, fallback: string): string {
  const name = document.personal.fullName.trim();
  if (name) return `${name} Resume`;
  return fallback;
}

function normalizeRecord(raw: unknown, fallbackIndex: number): ResumeRecord | null {
  if (!isRecord(raw)) return null;
  const document = normalizeDocument(raw.document);
  if (!document) return null;
  const now = new Date().toISOString();
  return {
    id: text(raw.id) || uid("cv"),
    name: text(raw.name) || recordName(document, `Resume ${fallbackIndex + 1}`),
    createdAt: text(raw.createdAt) || now,
    updatedAt: text(raw.updatedAt) || now,
    document,
  };
}

function fallbackLibrary(): ResumeLibrary {
  const now = new Date().toISOString();
  return {
    activeId: "cv-sample",
    records: [
      {
        id: "cv-sample",
        name: "Alex Morgan Resume",
        createdAt: now,
        updatedAt: now,
        document: cloneDocument(DEFAULT_DOCUMENT),
      },
    ],
  };
}

function normalizeLibrary(value: unknown): ResumeLibrary | null {
  if (!isRecord(value) || !Array.isArray(value.records)) return null;

  const records = value.records
    .map((record, index) => normalizeRecord(record, index))
    .filter((record): record is ResumeRecord => record !== null);

  if (!records.length) return null;

  const activeId = text(value.activeId);
  return {
    activeId: records.some((record) => record.id === activeId) ? activeId : records[0].id,
    records,
  };
}

export function createRecord(document: ResumeDocument, name: string): ResumeRecord {
  const now = new Date().toISOString();
  return {
    id: uid("cv"),
    name: name.trim() || recordName(document, "Untitled resume"),
    createdAt: now,
    updatedAt: now,
    document: cloneDocument(document),
  };
}

function storageFailureReason(error: unknown): StorageFailureReason {
  const record = isRecord(error) ? error : {};
  const name = typeof record.name === "string" ? record.name : "";
  const code = typeof record.code === "number" ? record.code : 0;

  if (
    name === "QuotaExceededError" ||
    name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    code === 22 ||
    code === 1014
  ) {
    return "quota";
  }
  if (name === "SecurityError" || name === "NotAllowedError") return "unavailable";
  return "unknown";
}

function preserveCorruptRaw(raw: string, label: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const key = `${CORRUPT_BACKUP_PREFIX}${label}:${Date.now()}`;
    window.localStorage.setItem(key, raw);
    return key;
  } catch {
    return null;
  }
}

export function readCorruptBackup(key: string): string | null {
  if (typeof window === "undefined") return null;
  if (!key.startsWith(CORRUPT_BACKUP_PREFIX)) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function loadLibraryWithStatus(): LibraryLoadResult {
  const sample: LibraryLoadResult = {
    library: fallbackLibrary(),
    source: "sample",
    recovered: false,
    corruptBackupKey: null,
  };
  if (typeof window === "undefined") return sample;

  const readKey = (key: string): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  let corruptBackupKey: string | null = null;
  let recovered = false;

  const libraryRaw = readKey(LIBRARY_KEY);
  if (libraryRaw) {
    try {
      const normalized = normalizeLibrary(JSON.parse(libraryRaw));
      if (normalized) {
        return {
          library: normalized,
          source: "library",
          recovered: false,
          corruptBackupKey: null,
        };
      }
      corruptBackupKey = preserveCorruptRaw(libraryRaw, "library");
      recovered = true;
    } catch {
      corruptBackupKey = preserveCorruptRaw(libraryRaw, "library");
      recovered = true;
    }
  }

  // Migrate the original single-document key from Vitae 1.0 if the newer
  // library key is missing or unreadable.
  const legacyRaw = readKey(STORAGE_KEY);
  if (legacyRaw) {
    try {
      const document = normalizeDocument(JSON.parse(legacyRaw));
      if (document) {
        const record = createRecord(document, recordName(document, "My resume"));
        return {
          library: { activeId: record.id, records: [record] },
          source: "legacy",
          recovered,
          corruptBackupKey,
        };
      }
      if (!corruptBackupKey) {
        corruptBackupKey = preserveCorruptRaw(legacyRaw, "legacy");
        recovered = true;
      }
    } catch {
      if (!corruptBackupKey) {
        corruptBackupKey = preserveCorruptRaw(legacyRaw, "legacy");
        recovered = true;
      }
    }
  }

  return { ...sample, recovered, corruptBackupKey };
}

export function loadLibrary(): ResumeLibrary {
  return loadLibraryWithStatus().library;
}

export function saveLibraryResult(library: ResumeLibrary): StorageSaveResult {
  if (typeof window === "undefined") {
    return { ok: false, reason: "unavailable", message: "Storage is only available in the browser." };
  }

  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
  } catch (error) {
    return {
      ok: false,
      reason: storageFailureReason(error),
      message: error instanceof Error ? error.message : undefined,
    };
  }

  // The legacy single-document key is a compatibility mirror. A failure here
  // does not mean the library itself was lost, so it is best-effort only.
  try {
    const active = library.records.find((record) => record.id === library.activeId);
    if (active) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(active.document));
    }
  } catch {
    // Ignore mirror failures.
  }

  return { ok: true };
}

export function saveLibrary(library: ResumeLibrary): boolean {
  return saveLibraryResult(library).ok;
}

/** Approximate localStorage use, counting UTF-16 key/value characters. */
export function localStorageByteUsage(): number {
  if (typeof window === "undefined") return 0;
  try {
    let total = 0;
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key) continue;
      const value = window.localStorage.getItem(key) ?? "";
      total += (key.length + value.length) * 2;
    }
    return total;
  } catch {
    return 0;
  }
}

export async function getStorageEstimate(): Promise<{
  usage: number;
  quota: number;
} | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return null;
  try {
    const estimate = await navigator.storage.estimate();
    return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 };
  } catch {
    return null;
  }
}


export function loadDocument(): ResumeDocument {
  if (typeof window === "undefined") return DEFAULT_DOCUMENT;
  const library = loadLibrary();
  return (
    library.records.find((record) => record.id === library.activeId)?.document ??
    library.records[0]?.document ??
    DEFAULT_DOCUMENT
  );
}

export function saveDocument(document: ResumeDocument): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(document));
    return true;
  } catch {
    return false;
  }
}

export function publishDocument(slug: string, document: ResumeDocument): boolean {
  if (typeof window === "undefined") return false;
  try {
    const safeSlug = sanitizeSlug(slug);
    window.localStorage.setItem(
      `${PUBLISH_PREFIX}${safeSlug}`,
      JSON.stringify({ publishedAt: new Date().toISOString(), document }),
    );
    return true;
  } catch {
    return false;
  }
}

export function readPublishedDocument(slug: string): ResumeDocument | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${PUBLISH_PREFIX}${sanitizeSlug(slug)}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    return normalizeDocument(parsed.document);
  } catch {
    return null;
  }
}

export function hasPublishedDocument(slug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${PUBLISH_PREFIX}${sanitizeSlug(slug)}`) !== null;
  } catch {
    return false;
  }
}

export function createLibraryBackup(library: ResumeLibrary): LibraryBackupFile {
  return {
    kind: "kricv-library",
    version: 1,
    exportedAt: new Date().toISOString(),
    activeId: library.activeId,
    records: library.records.map((record) => ({
      ...record,
      document: cloneDocument(record.document),
    })),
  };
}

export function parseLibraryBackup(value: unknown): ResumeLibrary | null {
  if (!isRecord(value) || value.kind !== "kricv-library") return null;
  return normalizeLibrary(value);
}
