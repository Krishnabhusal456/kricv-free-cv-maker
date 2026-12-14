import type {
  DateFormat,
  DisplayUnit,
  EducationLayout,
  EducationOrder,
  FormatSettings,
  HeaderAlign,
  PageSize,
  SideAlign,
  SkillsCategoryLayout,
  SkillsLayout,
} from "@/lib/types";

export const FORMAT_STORAGE_KEY = "kricv-format-settings";

export const IN_TO_PX = 96;
export const PT_TO_PX = 96 / 72;
export const MM_PER_IN = 25.4;
export const PT_PER_IN = 72;

export const DEFAULT_FORMAT: FormatSettings = {
  pageSize: "a4",
  unit: "in",
  headerFooter: 0.5,
  marginTop: 1,
  marginBottom: 1,
  marginLeft: 1,
  marginRight: 1,
  sectionGap: 24,
  titleGap: 24,
  blockGap: 12,
  blockPadding: 2,
  linkMargins: true,
  dateFormat: "MM.YYYY",
  headerAlign: "left",
  dateAlign: "right",
  locationAlign: "right",
  bulletPrefix: true,
  skillsLayout: "inline",
  skillColumns: 4,
  skillsCategoryLayout: "inline",
  skillCategoryColumns: 2,
  educationOrder: "institution-degree-year",
  educationLayout: "stacked",
};

export const FORMAT_LIMITS = {
  margin: { min: 0, max: 2, step: 0.05 },
  headerFooter: { min: 0, max: 2, step: 0.05 },
  sectionGap: { min: 0, max: 72, step: 1 },
  titleGap: { min: 0, max: 72, step: 1 },
  blockGap: { min: 0, max: 48, step: 1 },
  blockPadding: { min: 0, max: 24, step: 1 },
  skillColumns: { min: 1, max: 6, step: 1 },
  skillCategoryColumns: { min: 1, max: 4, step: 1 },
} as const;

export const PAGE_SIZE_OPTIONS: Array<{ value: PageSize; label: string }> = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "Letter" },
];

/**
 * Regions where US Letter is the usual office paper size. Everywhere else A4
 * is the safer default. The list intentionally covers the common Letter
 * markets rather than every historical exception.
 */
const LETTER_REGIONS = new Set([
  "US",
  "CA",
  "MX",
  "PH",
  "CL",
  "CO",
  "CR",
  "DO",
  "GT",
  "PA",
  "PR",
  "SV",
  "VE",
  "BZ",
  "HN",
  "NI",
]);

function regionFromLocale(locale: string | null | undefined): string | null {
  if (!locale) return null;
  try {
    const region = new Intl.Locale(locale.replace(/_/g, "-")).region;
    if (region && /^[A-Z]{2}$/.test(region)) return region;
  } catch {
    // Older browsers or hand-written locale strings fall through.
  }
  const parts = locale.replace(/_/g, "-").split("-");
  for (const part of parts.slice(1)) {
    if (/^[A-Za-z]{2}$/.test(part)) return part.toUpperCase();
  }
  return null;
}

/** Returns the paper size for an explicit locale region, or null if it has none. */
export function pageSizeForLocale(locale: string | null | undefined): PageSize | null {
  const region = regionFromLocale(locale);
  if (!region) return null;
  return LETTER_REGIONS.has(region) ? "letter" : "a4";
}

export function browserLocales(): string[] {
  if (typeof navigator === "undefined") return [];
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.filter((locale): locale is string => Boolean(locale));
}

/**
 * Default for new CVs. The first browser language with a region decides, so a
 * US visitor gets Letter while a UK or Indian visitor gets A4.
 */
export function preferredPageSize(locales: readonly string[] = browserLocales()): PageSize {
  for (const locale of locales) {
    const size = pageSizeForLocale(locale);
    if (size) return size;
  }
  return DEFAULT_FORMAT.pageSize;
}

export function defaultFormatSettings(): FormatSettings {
  // Only real browser documents get a locale default. During server rendering
  // and unit tests the stable A4 default is used, which avoids hydration
  // mismatches between the server and the client.
  const pageSize =
    typeof window !== "undefined" && typeof document !== "undefined"
      ? preferredPageSize()
      : DEFAULT_FORMAT.pageSize;
  return { ...DEFAULT_FORMAT, pageSize };
}

export const UNIT_OPTIONS: Array<{ value: DisplayUnit; label: string }> = [
  { value: "in", label: "in" },
  { value: "mm", label: "mm" },
  { value: "pt", label: "pt" },
];

export const DATE_FORMAT_OPTIONS: Array<{ value: DateFormat; label: string }> = [
  { value: "MM.YYYY", label: "MM.YYYY" },
  { value: "MMM YYYY", label: "MMM YYYY" },
  { value: "Month YYYY", label: "Month YYYY" },
  { value: "YYYY-MM", label: "YYYY-MM" },
  { value: "DD.MM.YYYY", label: "DD.MM.YYYY" },
  { value: "YYYY", label: "YYYY" },
];

export const HEADER_ALIGN_OPTIONS: Array<{ value: HeaderAlign; label: string }> = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

export const SIDE_ALIGN_OPTIONS: Array<{ value: SideAlign; label: string }> = [
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

export const SKILLS_LAYOUT_OPTIONS: Array<{ value: SkillsLayout; label: string }> = [
  { value: "inline", label: "In line" },
  { value: "columns", label: "Columns" },
];

export const SKILLS_CATEGORY_OPTIONS: Array<{ value: SkillsCategoryLayout; label: string }> = [
  { value: "inline", label: "In line" },
  { value: "category-columns", label: "Category columns" },
];

export const EDUCATION_LAYOUT_OPTIONS: Array<{ value: EducationLayout; label: string }> = [
  { value: "stacked", label: "Stacked" },
  { value: "inline", label: "Inline" },
];

export const EDUCATION_ORDER_OPTIONS: Array<{
  value: EducationOrder;
  label: string;
  parts: Array<"institution" | "degree" | "year">;
}> = [
  {
    value: "institution-degree-year",
    label: "Institution → Degree → Year",
    parts: ["institution", "degree", "year"],
  },
  {
    value: "institution-degree",
    label: "Institution → Degree",
    parts: ["institution", "degree"],
  },
  {
    value: "institution-year-degree",
    label: "Institution → Year → Degree",
    parts: ["institution", "year", "degree"],
  },
  {
    value: "year-institution-degree",
    label: "Year → Institution → Degree",
    parts: ["year", "institution", "degree"],
  },
];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function integer(value: unknown, fallback: number, min: number, max: number): number {
  return Math.round(clampNumber(value, fallback, min, max));
}

function oneOf<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function normalizeFormatSettings(raw: unknown): FormatSettings {
  const record = isRecord(raw) ? raw : {};
  return {
    pageSize: oneOf<PageSize>(record.pageSize, ["a4", "letter"], DEFAULT_FORMAT.pageSize),
    unit: oneOf<DisplayUnit>(record.unit, ["in", "mm", "pt"], DEFAULT_FORMAT.unit),
    headerFooter: clampNumber(
      record.headerFooter,
      DEFAULT_FORMAT.headerFooter,
      FORMAT_LIMITS.headerFooter.min,
      FORMAT_LIMITS.headerFooter.max,
    ),
    marginTop: clampNumber(
      record.marginTop,
      DEFAULT_FORMAT.marginTop,
      FORMAT_LIMITS.margin.min,
      FORMAT_LIMITS.margin.max,
    ),
    marginBottom: clampNumber(
      record.marginBottom,
      DEFAULT_FORMAT.marginBottom,
      FORMAT_LIMITS.margin.min,
      FORMAT_LIMITS.margin.max,
    ),
    marginLeft: clampNumber(
      record.marginLeft,
      DEFAULT_FORMAT.marginLeft,
      FORMAT_LIMITS.margin.min,
      FORMAT_LIMITS.margin.max,
    ),
    marginRight: clampNumber(
      record.marginRight,
      DEFAULT_FORMAT.marginRight,
      FORMAT_LIMITS.margin.min,
      FORMAT_LIMITS.margin.max,
    ),
    sectionGap: clampNumber(
      record.sectionGap,
      DEFAULT_FORMAT.sectionGap,
      FORMAT_LIMITS.sectionGap.min,
      FORMAT_LIMITS.sectionGap.max,
    ),
    titleGap: clampNumber(
      record.titleGap,
      DEFAULT_FORMAT.titleGap,
      FORMAT_LIMITS.titleGap.min,
      FORMAT_LIMITS.titleGap.max,
    ),
    blockGap: clampNumber(
      record.blockGap,
      DEFAULT_FORMAT.blockGap,
      FORMAT_LIMITS.blockGap.min,
      FORMAT_LIMITS.blockGap.max,
    ),
    blockPadding: clampNumber(
      record.blockPadding,
      DEFAULT_FORMAT.blockPadding,
      FORMAT_LIMITS.blockPadding.min,
      FORMAT_LIMITS.blockPadding.max,
    ),
    linkMargins: bool(record.linkMargins, DEFAULT_FORMAT.linkMargins),
    dateFormat: oneOf<DateFormat>(
      record.dateFormat,
      DATE_FORMAT_OPTIONS.map((option) => option.value),
      DEFAULT_FORMAT.dateFormat,
    ),
    headerAlign: oneOf<HeaderAlign>(
      record.headerAlign,
      ["left", "center", "right"],
      DEFAULT_FORMAT.headerAlign,
    ),
    dateAlign: oneOf<SideAlign>(record.dateAlign, ["left", "right"], DEFAULT_FORMAT.dateAlign),
    locationAlign: oneOf<SideAlign>(
      record.locationAlign,
      ["left", "right"],
      DEFAULT_FORMAT.locationAlign,
    ),
    bulletPrefix: bool(record.bulletPrefix, DEFAULT_FORMAT.bulletPrefix),
    skillsLayout: oneOf<SkillsLayout>(
      record.skillsLayout,
      ["inline", "columns"],
      DEFAULT_FORMAT.skillsLayout,
    ),
    skillColumns: integer(
      record.skillColumns,
      DEFAULT_FORMAT.skillColumns,
      FORMAT_LIMITS.skillColumns.min,
      FORMAT_LIMITS.skillColumns.max,
    ),
    skillsCategoryLayout: oneOf<SkillsCategoryLayout>(
      record.skillsCategoryLayout,
      ["inline", "category-columns"],
      DEFAULT_FORMAT.skillsCategoryLayout,
    ),
    skillCategoryColumns: integer(
      record.skillCategoryColumns,
      DEFAULT_FORMAT.skillCategoryColumns,
      FORMAT_LIMITS.skillCategoryColumns.min,
      FORMAT_LIMITS.skillCategoryColumns.max,
    ),
    educationOrder: oneOf<EducationOrder>(
      record.educationOrder,
      EDUCATION_ORDER_OPTIONS.map((option) => option.value),
      DEFAULT_FORMAT.educationOrder,
    ),
    educationLayout: oneOf<EducationLayout>(
      record.educationLayout,
      ["stacked", "inline"],
      DEFAULT_FORMAT.educationLayout,
    ),
  };
}

export function loadFormatSettings(): FormatSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FORMAT_STORAGE_KEY);
    if (!raw) return null;
    return normalizeFormatSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveFormatSettings(format: FormatSettings): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(FORMAT_STORAGE_KEY, JSON.stringify(format));
    return true;
  } catch {
    return false;
  }
}

export function getPageDimensions(pageSize: PageSize): {
  width: number;
  height: number;
  printWidth: string;
  printHeight: string;
  label: string;
  labelMetric: string;
} {
  if (pageSize === "letter") {
    return {
      width: 816,
      height: 1056,
      printWidth: "8.5in",
      printHeight: "11in",
      label: "Letter",
      labelMetric: "8.5 × 11 in",
    };
  }
  return {
    width: 794,
    height: 1123,
    printWidth: "210mm",
    printHeight: "297mm",
    label: "A4",
    labelMetric: "210 × 297 mm",
  };
}

export function inToPx(value: number): number {
  return value * IN_TO_PX;
}

export function ptToPx(value: number): number {
  return value * PT_TO_PX;
}

export function pxToIn(value: number): number {
  return value / IN_TO_PX;
}

export function pxToPt(value: number): number {
  return value / PT_TO_PX;
}

/**
 * The header/footer inset is a minimum safe distance from the top and bottom
 * page edges. Body margins win whenever they are larger.
 */
export function effectivePageMargins(format: FormatSettings): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  return {
    top: inToPx(Math.max(format.marginTop, format.headerFooter)),
    right: inToPx(format.marginRight),
    bottom: inToPx(Math.max(format.marginBottom, format.headerFooter)),
    left: inToPx(format.marginLeft),
  };
}

export function toDisplayValue(
  value: number,
  kind: "margin" | "gap",
  unit: DisplayUnit,
): number {
  if (kind === "margin") {
    if (unit === "mm") return value * MM_PER_IN;
    if (unit === "pt") return value * PT_PER_IN;
    return value;
  }
  if (unit === "in") return value / PT_PER_IN;
  if (unit === "mm") return (value / PT_PER_IN) * MM_PER_IN;
  return value;
}

export function fromDisplayValue(
  value: number,
  kind: "margin" | "gap",
  unit: DisplayUnit,
): number {
  if (kind === "margin") {
    if (unit === "mm") return value / MM_PER_IN;
    if (unit === "pt") return value / PT_PER_IN;
    return value;
  }
  if (unit === "in") return value * PT_PER_IN;
  if (unit === "mm") return (value / MM_PER_IN) * PT_PER_IN;
  return value;
}

export function displayStep(kind: "margin" | "gap", unit: DisplayUnit): number {
  const canonical = kind === "margin" ? FORMAT_LIMITS.margin.step : FORMAT_LIMITS.sectionGap.step;
  const converted = toDisplayValue(canonical, kind, unit);
  return converted < 1 ? Number(converted.toFixed(2)) : Number(converted.toFixed(1));
}

export function formatDisplayValue(
  value: number,
  kind: "margin" | "gap",
  unit: DisplayUnit,
): string {
  const converted = toDisplayValue(value, kind, unit);
  if (unit === "pt") {
    return Number.isInteger(converted) ? `${converted}` : converted.toFixed(1);
  }
  if (unit === "mm") return converted.toFixed(1);
  return converted.toFixed(2);
}

export function unitLabel(unit: DisplayUnit): string {
  return unit;
}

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

const SHORT_MONTHS = MONTHS.map((month) => month.slice(0, 3));

interface ParsedDate {
  year: number;
  month?: number;
  day?: number;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function validMonth(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 12;
}

function validDay(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 31;
}

function monthFromName(value: string): number | null {
  const clean = value.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length < 3) return null;
  const index = MONTHS.findIndex((month) => {
    const lower = month.toLowerCase();
    return lower === clean || (clean.length >= 3 && lower.startsWith(clean.slice(0, 3)));
  });
  return index >= 0 ? index + 1 : null;
}

function parseDate(raw: string): ParsedDate | null {
  const value = raw.trim();
  if (!value) return null;

  const iso = value.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]);
    const day = iso[3] ? Number(iso[3]) : undefined;
    if (validMonth(month) && (day === undefined || validDay(day))) return { year, month, day };
  }

  const threePart = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (threePart) {
    let first = Number(threePart[1]);
    let second = Number(threePart[2]);
    const year = Number(threePart[3]);
    let day = first;
    let month = second;
    if (first <= 12 && second > 12) {
      month = first;
      day = second;
    }
    if (validMonth(month) && validDay(day)) return { year, month, day };
    first = 0;
    second = 0;
  }

  const dotted = value.match(/^(\d{1,2})[./-](\d{4})$/);
  if (dotted) {
    const month = Number(dotted[1]);
    const year = Number(dotted[2]);
    if (validMonth(month)) return { year, month };
  }

  const named = value.match(/^(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(\d{2,4})$/);
  if (named) {
    const day = named[1] ? Number(named[1]) : undefined;
    const month = monthFromName(named[2]);
    let year = Number(named[3]);
    if (year < 100) year += year >= 70 ? 1900 : 2000;
    if (month && (day === undefined || validDay(day))) return { year, month, day };
  }

  const yearOnly = value.match(/^(\d{4})$/);
  if (yearOnly) return { year: Number(yearOnly[1]) };

  return null;
}

export function isPresentDate(value: string): boolean {
  return /^(present|current|now|ongoing)$/i.test(value.trim());
}

export function formatDateValue(value: string, format: DateFormat): string {
  const text = value.trim();
  if (!text) return "";
  if (isPresentDate(text)) return "Present";

  const parsed = parseDate(text);
  if (!parsed) return text;

  const { year, month, day } = parsed;
  switch (format) {
    case "MM.YYYY":
      return month ? `${pad(month)}.${year}` : `${year}`;
    case "MMM YYYY":
      return month ? `${SHORT_MONTHS[month - 1]} ${year}` : `${year}`;
    case "Month YYYY":
      return month ? `${MONTHS[month - 1]} ${year}` : `${year}`;
    case "YYYY-MM":
      return month ? `${year}-${pad(month)}` : `${year}`;
    case "DD.MM.YYYY":
      return month && day ? `${pad(day)}.${pad(month)}.${year}` : `${year}`;
    case "YYYY":
      return `${year}`;
    default:
      return text;
  }
}

export function formatDateRange(
  start: string,
  end: string,
  format: DateFormat = DEFAULT_FORMAT.dateFormat,
): string {
  const from = formatDateValue(start, format);
  const to = formatDateValue(end, format);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

export function dateFormatExample(format: DateFormat): string {
  return formatDateRange("2020-01-15", "Present", format);
}

export function educationOrderParts(
  order: EducationOrder,
): Array<"institution" | "degree" | "year"> {
  return (
    EDUCATION_ORDER_OPTIONS.find((option) => option.value === order)?.parts ?? [
      "institution",
      "degree",
      "year",
    ]
  );
}
