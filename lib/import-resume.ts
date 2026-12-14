import { createBlankDocument } from "@/lib/defaults";
import { escapeHtml } from "@/lib/rich-text";
import type {
  PersonalInfo,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  SectionKind,
} from "@/lib/types";
import { sanitizeSlug, uid } from "@/lib/utils";

export type ResumeImportFileKind = "pdf" | "docx";

export interface ImportTextLine {
  text: string;
  bullet?: boolean;
  heading?: boolean;
  headingLevel?: number;
}

export interface ParsedResumeSkill {
  id: string;
  name: string;
  category?: string;
  description: string;
}

export interface ParsedResumeEntry {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  startDate: string;
  endDate: string;
  url: string;
  /** Plain text. Lines beginning with a bullet glyph become list items. */
  description: string;
}

export interface ParsedResumeSection {
  id: string;
  kind: SectionKind;
  title: string;
  included: boolean;
  entries: ParsedResumeEntry[];
  skills: ParsedResumeSkill[];
  content: string;
}

export interface ParsedResume {
  personal: PersonalInfo;
  summary: string;
  sections: ParsedResumeSection[];
  warnings: string[];
  source: ResumeImportFileKind;
  linkedin: boolean;
  rawText: string;
  stats: {
    lines: number;
    sections: number;
    entries: number;
    skills: number;
  };
}

export interface BuildResumeOptions {
  personal?: PersonalInfo;
  summary?: string;
  includedSectionIds?: string[];
  base?: ResumeDocument;
  recordName?: string;
}

interface RawSection {
  descriptor: SectionDescriptor;
  title: string;
  lines: ImportTextLine[];
}

type SectionDescriptorKind = SectionKind | "summary" | "contact";

interface SectionDescriptor {
  kind: SectionDescriptorKind;
  title: string;
  /** True for an unrecognised Word heading, as opposed to a known alias. */
  synthetic?: boolean;
}

interface DateRange {
  start: string;
  end: string;
  index: number;
  length: number;
  raw: string;
}

interface EntryDraft {
  headers: ImportTextLine[];
  body: ImportTextLine[];
  startDate: string;
  endDate: string;
}

const EMPTY_PERSONAL: PersonalInfo = {
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
  photo: "",
  summary: "",
};

const BULLET_PREFIX = /^\s*(?:[•▪◦●■‣⁃∙]|[-*])\s+/;
const BULLET_GLYPH = /^[•▪◦●■‣⁃∙]\s*/;

const MONTH_PATTERN =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DATE_PART = `(?:${MONTH_PATTERN}\\.?\\s+\\d{4}|\\d{1,2}[/.]\\d{4}|\\d{4}-\\d{2}|\\d{4})`;
const DATE_RANGE_RE = new RegExp(
  `\\b(${DATE_PART})\\s*(?:–|—|-|to|until)\\s*(${DATE_PART}|Present|Current|Now|Ongoing)\\b`,
  "i",
);
const DATE_SINGLE_RE = new RegExp(`\\b(${DATE_PART})\\b`, "i");

const SECTION_ALIASES: Array<{ aliases: string[]; kind: SectionDescriptorKind; title: string }> = [
  {
    aliases: [
      "summary",
      "professional summary",
      "profile",
      "about",
      "about me",
      "objective",
      "career summary",
      "executive summary",
      "personal statement",
    ],
    kind: "summary",
    title: "Summary",
  },
  {
    aliases: ["contact", "contact info", "contact information"],
    kind: "contact",
    title: "Contact",
  },
  {
    aliases: [
      "experience",
      "work experience",
      "professional experience",
      "employment",
      "employment history",
      "work history",
      "career history",
      "relevant experience",
    ],
    kind: "experience",
    title: "Experience",
  },
  {
    aliases: ["education", "academic background", "education and training", "training"],
    kind: "education",
    title: "Education",
  },
  {
    aliases: [
      "skills",
      "top skills",
      "technical skills",
      "core skills",
      "core competencies",
      "areas of expertise",
      "expertise",
      "technologies",
      "tools",
      "skills and interests",
    ],
    kind: "skills",
    title: "Skills",
  },
  {
    aliases: ["languages", "language skills"],
    kind: "languages",
    title: "Languages",
  },
  {
    aliases: ["projects", "personal projects", "selected projects", "side projects", "portfolio", "selected work"],
    kind: "projects",
    title: "Projects",
  },
  {
    aliases: [
      "certifications",
      "certificates",
      "licenses",
      "licenses and certifications",
      "licenses & certifications",
      "courses",
    ],
    kind: "certifications",
    title: "Certifications",
  },
  {
    aliases: ["awards", "honors", "honours", "achievements", "awards and honors", "honors & awards"],
    kind: "awards",
    title: "Awards",
  },
  {
    aliases: ["volunteer", "volunteering", "volunteer experience", "community involvement"],
    kind: "volunteer",
    title: "Volunteer",
  },
  {
    aliases: ["publications", "presentations", "talks", "papers", "patents"],
    kind: "publications",
    title: "Publications",
  },
  {
    aliases: ["references", "recommendations"],
    kind: "references",
    title: "References",
  },
  {
    aliases: ["interests", "hobbies", "additional information", "additional info", "organizations", "test scores"],
    kind: "custom",
    title: "Additional information",
  },
];

const SECTION_LOOKUP = new Map<string, SectionDescriptor>();
for (const entry of SECTION_ALIASES) {
  for (const alias of entry.aliases) {
    SECTION_LOOKUP.set(normalizeHeading(alias), { kind: entry.kind, title: entry.title });
  }
}

const JOB_TITLE_WORDS =
  /\b(engineer|developer|designer|manager|director|analyst|consultant|specialist|coordinator|architect|scientist|lead|head|president|officer|associate|intern|administrator|strategist|producer|editor|writer|marketer|accountant|attorney|lawyer|teacher|professor|researcher|technician|supervisor|executive|founder|owner|partner|assistant|representative|agent|recruiter|planner|creative|artist|photographer|chef|nurse|therapist)\b/i;
const COMPANY_WORDS =
  /\b(inc|llc|ltd|limited|corp|corporation|company|co|group|holdings|partners|labs|lab|studio|agency|consulting|solutions|systems|technologies|technology|university|college|institute|school|academy|foundation|bank|hospital|clinic|media|ventures|services)\b/i;
const INSTITUTION_WORDS =
  /\b(university|college|institute|school|academy|polytechnic|faculty|conservatory)\b/i;

const LOCATION_QUALIFIERS = new Set(
  [
    "alabama",
    "alaska",
    "arizona",
    "arkansas",
    "california",
    "colorado",
    "connecticut",
    "delaware",
    "florida",
    "georgia",
    "hawaii",
    "idaho",
    "illinois",
    "indiana",
    "iowa",
    "kansas",
    "kentucky",
    "louisiana",
    "maine",
    "maryland",
    "massachusetts",
    "michigan",
    "minnesota",
    "mississippi",
    "missouri",
    "montana",
    "nebraska",
    "nevada",
    "new hampshire",
    "new jersey",
    "new mexico",
    "new york",
    "north carolina",
    "north dakota",
    "ohio",
    "oklahoma",
    "oregon",
    "pennsylvania",
    "rhode island",
    "south carolina",
    "south dakota",
    "tennessee",
    "texas",
    "utah",
    "vermont",
    "virginia",
    "washington",
    "west virginia",
    "wisconsin",
    "wyoming",
    "district of columbia",
    "united states",
    "united states of america",
    "usa",
    "us",
    "u s a",
    "canada",
    "mexico",
    "united kingdom",
    "uk",
    "england",
    "scotland",
    "wales",
    "ireland",
    "germany",
    "france",
    "spain",
    "portugal",
    "italy",
    "netherlands",
    "belgium",
    "switzerland",
    "austria",
    "sweden",
    "norway",
    "denmark",
    "finland",
    "poland",
    "czech republic",
    "czechia",
    "greece",
    "turkey",
    "india",
    "pakistan",
    "bangladesh",
    "china",
    "hong kong",
    "taiwan",
    "japan",
    "south korea",
    "korea",
    "singapore",
    "malaysia",
    "indonesia",
    "vietnam",
    "thailand",
    "philippines",
    "australia",
    "new zealand",
    "south africa",
    "nigeria",
    "kenya",
    "egypt",
    "israel",
    "united arab emirates",
    "uae",
    "saudi arabia",
    "qatar",
    "brazil",
    "argentina",
    "chile",
    "colombia",
    "peru",
    "uruguay",
    "ecuador",
    "bolivia",
    "venezuela",
  ].map((value) => value.toLowerCase()),
);

function normalizeHeading(value: string): string {
  return value
    .replace(/^[#>*\s]+/, "")
    .replace(/[*_#]+$/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();
}

function cleanLine(value: string): string {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function stripMarkdownEmphasis(value: string): string {
  return value
    .replace(/\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_match, label: string, url: string) => {
      const text = cleanLine(label);
      return text || cleanLine(url);
    })
    .replace(/<(https?:\/\/[^>]+)>/gi, "$1")
    .replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/(^|[\s(])\*(?!\s)(.+?)(?<!\s)\*(?=$|[\s).,;:!?])/g, "$1$2")
    .replace(/(^|[\s(])_(?!\s)(.+?)(?<!\s)_(?=$|[\s).,;:!?])/g, "$1$2");
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b\p{L}/gu, (letter) => letter.toUpperCase())
    .replace(/\b(And|Or|Of|The|A|An|In|At|For|To|With)\b/g, (word) => word.toLowerCase())
    .replace(/^./, (letter) => letter.toUpperCase());
}

function isPageNoise(value: string): boolean {
  const text = cleanLine(value);
  if (!text) return true;
  if (/^page\s+\d+\s+(?:of|de)\s+\d+$/i.test(text)) return true;
  if (/^\d{1,3}$/.test(text)) return true;
  if (/^linkedin$/i.test(text)) return true;
  if (/^curriculum vitae$/i.test(text)) return true;
  if (/^resume$/i.test(text)) return true;
  return false;
}

function isContactText(value: string): boolean {
  return /@|https?:\/\/|www\.|linkedin\.com|github\.com|\+?\d[\d\s().-]{6,}\d/i.test(value);
}

function isLikelyHeadingText(value: string): boolean {
  const text = cleanLine(value).replace(/:$/, "");
  if (!text || text.length > 60) return false;
  if (BULLET_PREFIX.test(text)) return false;
  if (isContactText(text)) return false;
  if (/[.!?]$/.test(text)) return false;
  if (DATE_RANGE_RE.test(text)) return false;
  return text.split(/\s+/).length <= 7;
}

function headingForLine(line: ImportTextLine): SectionDescriptor | null {
  if (line.bullet) return null;
  const text = cleanLine(line.text).replace(/:$/, "");
  if (!isLikelyHeadingText(text)) return null;

  const known = SECTION_LOOKUP.get(normalizeHeading(text));
  if (known) return known;

  const headingLevel = line.headingLevel ?? (line.heading ? 2 : 0);
  if (headingLevel > 0 && headingLevel <= 2 && !isContactText(text) && !/\d/.test(text)) {
    return { kind: "custom", title: titleCase(text), synthetic: true };
  }
  return null;
}

function markdownTableRow(value: string): string | null {
  const text = value.trim();
  if (!text.startsWith("|") || !text.endsWith("|")) return null;
  const cells = text
    .slice(1, -1)
    .split("|")
    .map((cell) => cleanLine(stripMarkdownEmphasis(cell)))
    .filter(Boolean);
  if (!cells.length) return null;
  if (cells.every((cell) => /^:?-{2,}:?$/.test(cell))) return null;
  return cells.join(" | ");
}

/**
 * Mammoth emits Markdown for DOCX. Preserve its heading and list hints so the
 * parser can distinguish section headings from body text.
 */
export function markdownToImportLines(markdown: string): ImportTextLine[] {
  const lines: ImportTextLine[] = [];
  for (const raw of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const table = markdownTableRow(trimmed);
    if (table) {
      lines.push({ text: table });
      continue;
    }
    if (/^!\[[^\]]*\]\([^)]*\)$/.test(trimmed)) continue;

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const text = cleanLine(stripMarkdownEmphasis(heading[2]));
      if (text) {
        lines.push({
          text,
          heading: true,
          headingLevel: heading[1].length,
        });
      }
      continue;
    }

    const bullet = trimmed.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      const text = cleanLine(stripMarkdownEmphasis(bullet[1]));
      if (text) lines.push({ text, bullet: true });
      continue;
    }

    const text = cleanLine(stripMarkdownEmphasis(trimmed));
    if (!text) continue;

    // A standalone bold line is usually a section heading in resumes exported
    // from Word without named heading styles.
    const boldOnly = trimmed.match(/^\*\*(.+)\*\*$/);
    const headingText = boldOnly ? cleanLine(stripMarkdownEmphasis(boldOnly[1])) : text;
    const looksLikeHeading =
      Boolean(boldOnly) &&
      isLikelyHeadingText(headingText) &&
      (Boolean(SECTION_LOOKUP.get(normalizeHeading(headingText))) ||
        /^[A-Z0-9\s&/+-]{3,40}$/.test(headingText));
    lines.push(
      looksLikeHeading
        ? { text: headingText, heading: true, headingLevel: 2 }
        : { text },
    );
  }
  return lines;
}

function stripBullet(value: string): { text: string; bullet: boolean } {
  const text = cleanLine(value);
  if (BULLET_PREFIX.test(text)) {
    return { text: cleanLine(text.replace(BULLET_PREFIX, "")), bullet: true };
  }
  if (BULLET_GLYPH.test(text)) {
    return { text: cleanLine(text.replace(BULLET_GLYPH, "")), bullet: true };
  }
  return { text, bullet: false };
}

function pdfLines(value: string): ImportTextLine[] {
  const rawLines = value.replace(/\r\n?/g, "\n").split("\n");
  const lines: ImportTextLine[] = [];

  for (const raw of rawLines) {
    const stripped = stripBullet(raw);
    if (!stripped.text || isPageNoise(stripped.text)) continue;
    lines.push({ text: stripped.text, bullet: stripped.bullet });
  }

  // PDF text extraction often breaks a sentence across lines. Join only
  // obvious continuations so bullets and short labels stay separate.
  const merged: ImportTextLine[] = [];
  for (const line of lines) {
    const previous = merged[merged.length - 1];
    if (previous && !line.bullet && !previous.bullet) {
      const previousEndsSentence = /[.!?:;]$/.test(previous.text);
      const lineStartsLower = /^[a-z(]/.test(line.text);
      if (previous.text.endsWith("-") && lineStartsLower) {
        previous.text = `${previous.text.slice(0, -1)}${line.text}`;
        continue;
      }
      if (
        !previousEndsSentence &&
        lineStartsLower &&
        previous.text.length > 25 &&
        line.text.length > 25 &&
        !isContactText(previous.text) &&
        !isContactText(line.text) &&
        !isLikelyHeadingText(previous.text)
      ) {
        previous.text = `${previous.text} ${line.text}`;
        continue;
      }
    }
    merged.push({ ...line });
  }
  return merged;
}

function normalizedLines(input: string | ImportTextLine[]): ImportTextLine[] {
  if (typeof input === "string") return pdfLines(input);

  const lines: ImportTextLine[] = [];
  for (const line of input) {
    const stripped = stripBullet(line.text);
    if (!stripped.text || isPageNoise(stripped.text)) continue;
    lines.push({
      text: stripped.text,
      bullet: line.bullet ?? stripped.bullet,
      heading: line.heading,
      headingLevel: line.headingLevel,
    });
  }
  return lines;
}

function splitHeaderSegments(value: string): string[] {
  return value
    .split(/\s*(?:\||·|•|—|–)\s*/)
    .map((part) => cleanLine(part).replace(/^[-,;:]+|[-,;:]+$/g, ""))
    .filter(Boolean);
}

function isJobTitle(value: string): boolean {
  const text = cleanLine(value);
  if (!text || text.length > 90) return false;
  return JOB_TITLE_WORDS.test(text);
}

function isCompany(value: string): boolean {
  return COMPANY_WORDS.test(value);
}

function isInstitution(value: string): boolean {
  return INSTITUTION_WORDS.test(value);
}

function isLocation(value: string): boolean {
  const text = cleanLine(value);
  if (!text) return false;
  if (/^(remote|hybrid|on-site|onsite)$/i.test(text)) return true;
  if (/\b(area|region|metropolitan area)\b/i.test(text) && text.split(/\s+/).length <= 8) {
    return true;
  }
  if (/greater\s+[A-Z]/i.test(text) && text.split(/\s+/).length <= 6) return true;

  const parts = text
    .split(",")
    .map((part) => cleanLine(part))
    .filter(Boolean);
  if (parts.length >= 2) {
    const region = parts[parts.length - 1].replace(/\s+\d{4,6}$/, "");
    if (/^[A-Z]{2,3}$/.test(region)) return true;
    if (/^\d{4,6}$/.test(region)) return true;
    if (LOCATION_QUALIFIERS.has(region.toLowerCase())) return true;
  }

  const match = text.match(/^(.+?),\s*(.+)$/);
  if (!match) return false;
  const city = match[1].trim();
  const region = match[2].trim().replace(/\s+\d{4,6}$/, "");
  if (!/^[\p{L}.'’ -]{2,}$/u.test(city)) return false;

  if (/^[A-Z]{2,3}$/.test(region)) return true;
  if (/^\d{4,6}$/.test(region)) return true;
  return LOCATION_QUALIFIERS.has(region.toLowerCase());
}

function stripProtocol(value: string): string {
  return value.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

function extractEmail(text: string): string {
  return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";
}

function extractPhone(text: string): string {
  const withoutEmail = text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ");
  const candidates =
    withoutEmail.match(
      /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]\d{2,4}){1,4}/g,
    ) ?? [];

  for (const candidate of candidates) {
    const clean = cleanLine(candidate).replace(/\s+/g, " ");
    const digits = clean.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) continue;
    if (/\b(?:19|20)\d{2}\b/.test(clean) && !/[+()]/.test(clean)) continue;
    if (/^\d{4}[\s.-]\d{4}$/.test(clean)) continue;
    return clean;
  }
  return "";
}

function extractWebsites(text: string): string[] {
  const withoutEmail = text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ");
  const matches =
    withoutEmail.match(
      /(?:https?:\/\/)?(?:www\.)?(?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|me|co|ai|app|design|xyz|info|biz|us|uk|ca|de|fr|in|au|nl|se|es|it|ch|jp|cn|br|ru|za|ie|nz|sg|hk|kr|pl|pt|tr|mx|ar|cl|co|pe)(?:\/[^\s|,;)]*)?/gi,
    ) ?? [];
  return matches
    .map((match) => cleanLine(match).replace(/[.,;:]+$/, ""))
    .filter((match) => !/\.(?:js|ts|css|html?)$/i.test(match));
}

function applyContact(text: string, personal: PersonalInfo, forcedWebsite = false): void {
  const email = extractEmail(text);
  if (email && !personal.email) personal.email = email;

  const phone = extractPhone(text);
  if (phone && !personal.phone) personal.phone = phone;

  for (const raw of extractWebsites(text)) {
    const value = stripProtocol(raw);
    if (/linkedin\./i.test(value)) {
      if (!personal.linkedin) personal.linkedin = value;
    } else if (/github\./i.test(value)) {
      if (!personal.github) personal.github = value;
    } else if (!personal.website || forcedWebsite) {
      personal.website = value;
    }
  }
}

function headerNameCandidates(lines: ImportTextLine[]): number[] {
  const candidates: number[] = [];
  lines.slice(0, 8).forEach((line, index) => {
    if (line.bullet) return;
    const text = cleanLine(line.text);
    if (!text || SECTION_LOOKUP.has(normalizeHeading(text))) return;
    if (DATE_RANGE_RE.test(text) || isContactText(text) || isLocation(text)) return;
    if (/^contact(?:\s+info(?:rmation)?)?$/i.test(text)) return;
    if (text.length < 2 || text.length > 70) return;
    const segments = splitHeaderSegments(text);
    const first = segments[0] ?? text;
    if (!/\p{L}/u.test(first)) return;
    if (first.split(/\s+/).length > 5) return;
    candidates.push(index);
  });
  return candidates;
}

function parseHeader(
  inputLines: ImportTextLine[],
  contactLines: ImportTextLine[],
  linkedin: boolean,
): { personal: PersonalInfo; summary: string; used: Set<number> } {
  const personal: PersonalInfo = { ...EMPTY_PERSONAL };
  const used = new Set<number>();
  const header = inputLines.filter((line) => !line.bullet);

  const nameIndex = headerNameCandidates(header)[0] ?? -1;
  let titleFromNameLine = "";

  if (nameIndex >= 0) {
    used.add(nameIndex);
    const text = cleanLine(header[nameIndex].text);
    const segments = splitHeaderSegments(text);
    if (segments.length > 1) {
      personal.fullName = segments[0];
      const possibleTitle = segments.slice(1).find((part) => !isLocation(part));
      if (possibleTitle) titleFromNameLine = possibleTitle;
    } else {
      personal.fullName = text;
    }
  }

  // If the PDF sidebar put "Contact" before the name, the candidate search
  // above still finds the first line that looks like a person's name.
  if (!personal.fullName) {
    const fallback = header.find(
      (line) =>
        /\p{L}/u.test(line.text) &&
        !isContactText(line.text) &&
        !SECTION_LOOKUP.has(normalizeHeading(line.text)),
    );
    if (fallback) personal.fullName = cleanLine(fallback.text);
  }

  if (!titleFromNameLine) {
    for (let index = nameIndex + 1; index < header.length && index <= nameIndex + 5; index += 1) {
      if (index < 0) continue;
      const line = header[index];
      if (used.has(index) || line.bullet) continue;
      const text = cleanLine(line.text);
      if (!text || isContactText(text)) continue;
      if (isLocation(text)) continue;
      if (SECTION_LOOKUP.has(normalizeHeading(text))) break;
      if (/^contact(?:\s+info(?:rmation)?)?$/i.test(text)) continue;
      if (text.split(/\s+/).length > 12 || /[.!?]$/.test(text)) break;
      const segments = splitHeaderSegments(text);
      const candidate = segments.find((part) => !isLocation(part)) ?? text;
      titleFromNameLine = candidate;
      used.add(index);
      break;
    }
  }

  personal.jobTitle = titleFromNameLine;

  // Collect a location from any header segment. LinkedIn puts it on its own
  // line, while many resumes place it in the contact line.
  for (let index = 0; index < header.length; index += 1) {
    const line = header[index];
    if (line.bullet) continue;
    const segments = splitHeaderSegments(line.text);
    for (const segment of segments) {
      if (!isLocation(segment)) continue;
      if (!personal.location) personal.location = segment;
      used.add(index);
    }
    if (!personal.location && linkedin && index > nameIndex && index <= nameIndex + 4) {
      const text = cleanLine(line.text);
      if (
        text &&
        !isContactText(text) &&
        !SECTION_LOOKUP.has(normalizeHeading(text)) &&
        text.split(/\s+/).length >= 2 &&
        text.split(/\s+/).length <= 6 &&
        !isJobTitle(text)
      ) {
        personal.location = text;
        used.add(index);
      }
    }
  }

  for (let index = 0; index < header.length; index += 1) {
    applyContact(header[index].text, personal);
  }
  for (const line of contactLines) {
    applyContact(line.text, personal, true);
  }

  const summaryLines: string[] = [];
  for (let index = 0; index < header.length; index += 1) {
    if (used.has(index)) continue;
    const text = cleanLine(header[index].text);
    if (!text || isPageNoise(text) || isContactText(text)) continue;
    if (SECTION_LOOKUP.has(normalizeHeading(text))) continue;
    if (text.split(/\s+/).length >= 6 && text.length >= 40) summaryLines.push(text);
  }

  return {
    personal,
    summary: summaryLines.join(" ").replace(/\s+/g, " ").trim(),
    used,
  };
}

function rawSections(lines: ImportTextLine[]): { header: ImportTextLine[]; sections: RawSection[] } {
  const header: ImportTextLine[] = [];
  const sections: RawSection[] = [];
  let current: RawSection | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const descriptor = headingForLine(line);
    if (descriptor) {
      // A leading Word heading is usually the candidate's name or a title.
      // Wait for a couple of header lines or a known section before treating
      // an unrecognised heading as the start of a custom section.
      const isEarlySynthetic =
        descriptor.synthetic && !sections.length && header.length < 2;
      if (!isEarlySynthetic) {
        if (current) sections.push(current);
        current = {
          descriptor,
          title: descriptor.title,
          lines: [],
        };
        continue;
      }
    }
    if (current) {
      current.lines.push(line);
    } else {
      header.push(line);
    }
  }
  if (current) sections.push(current);
  return { header, sections };
}

function summaryText(lines: ImportTextLine[]): string {
  return lines
    .map((line) => cleanLine(line.text))
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseSkills(lines: ImportTextLine[], kind: "skills" | "languages"): ParsedResumeSkill[] {
  const skills: ParsedResumeSkill[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const text = cleanLine(line.text);
    if (!text) continue;

    const colon = text.match(/^([^:]{2,40}):\s*(.+)$/);
    const category = colon ? cleanLine(colon[1]) : undefined;
    const body = colon ? colon[2] : text;
    const pieces = body
      .split(/\s*[,;|•·]\s*/)
      .map((piece) => cleanLine(piece).replace(/^[-•]\s*/, "").replace(/[.;]+$/, ""))
      .filter(Boolean);

    for (const piece of pieces) {
      if (!piece || piece.length > 80) continue;
      if (piece.split(/\s+/).length > 10) continue;

      let name = piece;
      let description = "";
      if (kind === "languages") {
        const parenthetical = piece.match(/^([^()]+?)\s*\(([^)]+)\)$/);
        if (parenthetical) {
          name = cleanLine(parenthetical[1]);
          description = cleanLine(parenthetical[2]);
        }
      }
      if (!name) continue;

      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      skills.push({
        id: `import-skill-${skills.length + 1}`,
        name,
        category: category && category.length <= 40 ? category : undefined,
        description,
      });
    }
  }
  return skills;
}

function findDateRange(text: string): DateRange | null {
  const match = DATE_RANGE_RE.exec(text);
  if (!match || match.index === undefined) return null;
  const end = /^(?:present|current|now|ongoing)$/i.test(match[2]) ? "Present" : match[2];
  return {
    start: cleanLine(match[1]),
    end: cleanLine(end),
    index: match.index,
    length: match[0].length,
    raw: match[0],
  };
}

function findSingleDate(text: string): DateRange | null {
  const match = DATE_SINGLE_RE.exec(text);
  if (!match || match.index === undefined) return null;
  return {
    start: cleanLine(match[1]),
    end: "",
    index: match.index,
    length: match[0].length,
    raw: match[0],
  };
}

function dateForKind(text: string, kind: SectionKind): DateRange | null {
  const range = findDateRange(text);
  if (range) return range;
  if (kind === "education" || kind === "certifications" || kind === "awards") {
    return findSingleDate(text);
  }
  return null;
}

function stripDate(text: string, date: DateRange): string {
  const withoutDate = `${text.slice(0, date.index)} ${text.slice(date.index + date.length)}`;
  return cleanLine(
    withoutDate
      .replace(/\b\d+\s+yrs?(?:\s+\d+\s+mos?)?\b/gi, " ")
      .replace(/\b\d+\s+mos?\b/gi, " ")
      .replace(/\b(?:see more|show less)\b/gi, " ")
      .replace(/^[\s|·•,;:/–—-]+|[\s|·•,;:/–—-]+$/g, ""),
  );
}

function isHeaderLike(line: ImportTextLine): boolean {
  if (line.bullet) return false;
  const text = cleanLine(line.text);
  if (!text) return false;
  if (/[.!?]$/.test(text)) return false;
  if (text.split(/\s+/).length > 14) return false;
  return true;
}

function takeTrailingHeader(lines: ImportTextLine[]): ImportTextLine[] {
  const taken: ImportTextLine[] = [];
  for (let index = lines.length - 1; index >= 0 && taken.length < 3; index -= 1) {
    const line = lines[index];
    if (!isHeaderLike(line)) break;
    const text = cleanLine(line.text);
    const headerish =
      isJobTitle(text) ||
      isCompany(text) ||
      isInstitution(text) ||
      isLocation(text) ||
      (!/[.!?]$/.test(text) && text.split(/\s+/).length <= 9);
    if (!headerish) break;
    taken.unshift(line);
  }
  return taken;
}

function bodyToDescription(lines: ImportTextLine[]): string {
  const cleaned = lines
    .map((line) => ({ ...line, text: cleanLine(line.text) }))
    .filter((line) => line.text);
  if (!cleaned.length) return "";

  const explicitBullets = cleaned.some((line) => line.bullet);
  const output: string[] = [];
  let previousWasBullet = false;

  for (const line of cleaned) {
    if (line.bullet) {
      output.push(`• ${line.text}`);
      previousWasBullet = true;
      continue;
    }

    const previous = output[output.length - 1];
    const looksLikeWrappedBullet =
      previousWasBullet &&
      previous &&
      !/[.!?]$/.test(previous) &&
      /^[a-z(]/.test(line.text);
    if (looksLikeWrappedBullet) {
      output[output.length - 1] = `${previous} ${line.text}`;
      continue;
    }

    if (explicitBullets && line.text.length <= 220 && !/[.!?]$/.test(line.text)) {
      output.push(`• ${line.text}`);
      previousWasBullet = true;
      continue;
    }

    output.push(line.text);
    previousWasBullet = false;
  }

  return output.join("\n");
}

function parseEntryHeader(
  draft: EntryDraft,
  kind: SectionKind,
  linkedin: boolean,
): ParsedResumeEntry {
  const segments = draft.headers
    .flatMap((line) => splitHeaderSegments(line.text))
    .map((segment) => cleanLine(segment))
    .filter(Boolean);

  let location = "";
  const remaining: string[] = [];
  for (const segment of segments) {
    if (!location && isLocation(segment)) {
      location = segment;
    } else {
      remaining.push(segment);
    }
  }

  let title = "";
  let subtitle = "";
  let url = "";

  const pickUrl = remaining.find((segment) => /^(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.[a-z]{2,}\//i.test(segment));
  if (pickUrl) {
    url = stripProtocol(pickUrl);
  }
  const names = remaining.filter((segment) => segment !== pickUrl);

  const first = names[0] ?? "";
  const second = names[1] ?? "";
  const third = names[2] ?? "";

  if (kind === "experience") {
    const companyFirst = linkedin
      ? true
      : isCompany(first) && !isCompany(second)
        ? true
        : isJobTitle(second) && !isJobTitle(first);
    if (companyFirst) {
      subtitle = first;
      title = second;
    } else {
      title = first;
      subtitle = second;
    }
  } else if (kind === "education") {
    const institutionFirst = linkedin ? true : isInstitution(first) && !isInstitution(second);
    if (institutionFirst) {
      subtitle = first;
      title = second;
    } else {
      title = first;
      subtitle = second;
    }
  } else {
    title = first;
    subtitle = second;
  }

  if (!title && subtitle) {
    title = subtitle;
    subtitle = "";
  }
  if (third && !subtitle) subtitle = third;

  return {
    id: "pending",
    title: title.replace(/^[•·\s]+|[•·\s]+$/g, ""),
    subtitle: subtitle.replace(/^[•·\s]+|[•·\s]+$/g, ""),
    location,
    startDate: draft.startDate,
    endDate: draft.endDate,
    url,
    description: bodyToDescription(draft.body),
  };
}

function parseEntries(
  lines: ImportTextLine[],
  kind: SectionKind,
  linkedin: boolean,
): { entries: ParsedResumeEntry[]; warning: string | null } {
  const entries: ParsedResumeEntry[] = [];
  let current: EntryDraft | null = null;
  let pending: ImportTextLine[] = [];

  const finalize = () => {
    if (!current) return;
    const entry = parseEntryHeader(current, kind, linkedin);
    if (entry.title || entry.subtitle || entry.description) entries.push(entry);
    current = null;
  };

  for (const line of lines) {
    const date = dateForKind(line.text, kind);
    if (date) {
      const tail: ImportTextLine[] = current ? takeTrailingHeader(current.body) : [];
      if (current && tail.length) {
        current.body = current.body.slice(0, current.body.length - tail.length);
      }
      finalize();
      const remainder = stripDate(line.text, date);
      current = {
        headers: [...pending, ...tail],
        body: [],
        startDate: date.start,
        endDate: date.end,
      };
      pending = [];
      if (remainder) current.headers.push({ text: remainder });
      continue;
    }

    if (!current) {
      if (pending.length < 6) {
        pending.push(line);
      } else {
        pending[pending.length - 1] = {
          ...pending[pending.length - 1],
        };
      }
      continue;
    }

    if (!current.body.length && current.headers.length < 4 && isHeaderLike(line)) {
      current.headers.push(line);
    } else {
      current.body.push(line);
    }
  }
  finalize();

  if (!entries.length && lines.length) {
    // No dates at all. Certifications and similar sections often use one line
    // per item; experience-like sections become one entry that the user can
    // split after import.
    if (kind === "certifications" || kind === "awards" || kind === "publications") {
      for (const line of lines) {
        const candidate = cleanLine(line.text);
        if (!candidate || line.bullet) continue;
        entries.push({
          id: "pending",
          title: candidate,
          subtitle: "",
          location: "",
          startDate: "",
          endDate: "",
          url: "",
          description: "",
        });
      }
      if (entries.length) {
        return {
          entries,
          warning: "Dates were not detected in this section. Check the entries before applying.",
        };
      }
    }

    const header: ImportTextLine[] = [];
    const body: ImportTextLine[] = [];
    for (const line of lines) {
      if (!body.length && !line.bullet && header.length < 3 && isHeaderLike(line)) {
        header.push(line);
      } else {
        body.push(line);
      }
    }
    const draft: EntryDraft = { headers: header, body, startDate: "", endDate: "" };
    const entry = parseEntryHeader(draft, kind, linkedin);
    if (entry.title || entry.subtitle || entry.description) entries.push(entry);
    return {
      entries,
      warning: "Dates were not detected in this section. Check the entries before applying.",
    };
  }

  const missingDates = entries.filter((entry) => !entry.startDate && !entry.endDate).length;
  return {
    entries,
    warning:
      missingDates > 0
        ? `${missingDates} ${missingDates === 1 ? "entry has" : "entries have"} no detected dates.`
        : null,
  };
}

function parseSection(section: RawSection, linkedin: boolean): {
  parsed: ParsedResumeSection | null;
  summary: string;
  warning: string | null;
} {
  const { descriptor } = section;
  const lines = section.lines;

  if (descriptor.kind === "summary") {
    return {
      parsed: null,
      summary: summaryText(lines),
      warning: null,
    };
  }
  if (descriptor.kind === "contact") {
    return { parsed: null, summary: "", warning: null };
  }

  const base = {
    id: `import-section-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    kind: descriptor.kind as SectionKind,
    title: section.title,
    included: true,
    entries: [] as ParsedResumeEntry[],
    skills: [] as ParsedResumeSkill[],
    content: "",
  };

  if (descriptor.kind === "skills" || descriptor.kind === "languages") {
    const skills = parseSkills(lines, descriptor.kind);
    if (!skills.length) {
      const content = summaryText(lines);
      if (!content) return { parsed: null, summary: "", warning: null };
      return {
        parsed: { ...base, kind: "custom", content },
        summary: "",
        warning: `No individual skills were detected under “${section.title}”.`,
      };
    }
    return { parsed: { ...base, skills }, summary: "", warning: null };
  }

  if (descriptor.kind === "custom") {
    const content = lines
      .map((line) => (line.bullet ? `• ${cleanLine(line.text)}` : cleanLine(line.text)))
      .filter(Boolean)
      .join("\n");
    if (!content) return { parsed: null, summary: "", warning: null };
    return { parsed: { ...base, content }, summary: "", warning: null };
  }

  const { entries, warning } = parseEntries(lines, descriptor.kind, linkedin);
  if (!entries.length) return { parsed: null, summary: "", warning: null };
  const cleanEntries = entries.map((entry, index) => ({
    ...entry,
    id: `import-entry-${index + 1}`,
  }));
  return {
    parsed: { ...base, entries: cleanEntries },
    summary: "",
    warning: warning ? `${section.title}: ${warning}` : null,
  };
}

export function isLinkedInProfileText(text: string): boolean {
  const value = text.replace(/\r/g, "");
  if (!/linkedin/i.test(value)) return false;
  const hasPageFooter = /page\s+\d+\s+of\s+\d+/i.test(value);
  const hasTopSkills = /(?:^|\n)\s*top skills\s*(?:\n|$)/i.test(value);
  const hasContactSection = /(?:^|\n)\s*contact(?:\s+info(?:rmation)?)?\s*(?:\n|$)/i.test(value);
  const hasProfileUrl = /linkedin\.com\/in\//i.test(value);
  return hasPageFooter || (hasTopSkills && hasProfileUrl) || (hasContactSection && hasProfileUrl);
}

export function parseResumeText(
  input: string | ImportTextLine[],
  options: { source: ResumeImportFileKind; linkedin?: boolean },
): ParsedResume {
  const lines = normalizedLines(input);
  const raw = typeof input === "string" ? input : input.map((line) => line.text).join("\n");
  const linkedin = options.linkedin ?? false;
  const { header, sections: rawSectionList } = rawSections(lines);

  // Some LinkedIn and sidebar-style PDFs put "Contact" before the name. When
  // nothing preceded that section, fold its lines into the header so the name,
  // headline, and contact details are still discovered.
  if (!header.length && rawSectionList[0]?.descriptor.kind === "contact") {
    const [contact] = rawSectionList.splice(0, 1);
    header.push(...contact.lines);
  }

  const contactLines = rawSectionList
    .filter((section) => section.descriptor.kind === "contact")
    .flatMap((section) => section.lines);
  const { personal, summary: headerSummary } = parseHeader(header, contactLines, linkedin);

  // Contact sections can be after the summary; collect their details too.
  for (const line of contactLines) applyContact(line.text, personal, true);

  const sections: ParsedResumeSection[] = [];
  const warnings: string[] = [];
  const summaryParts: string[] = [];
  if (headerSummary) summaryParts.push(headerSummary);

  const seenSectionIds = new Set<string>();
  for (const rawSection of rawSectionList) {
    const { parsed, summary, warning } = parseSection(rawSection, linkedin);
    if (summary) summaryParts.push(summary);
    if (warning) warnings.push(warning);
    if (!parsed) continue;
    let id = parsed.id;
    let index = 2;
    while (seenSectionIds.has(id)) {
      id = `${parsed.id}-${index}`;
      index += 1;
    }
    seenSectionIds.add(id);
    sections.push({ ...parsed, id });
  }

  if (!personal.fullName) {
    warnings.push("No name was detected. Add it in the review step.");
  }
  if (!personal.email && !personal.phone) {
    warnings.push("No email or phone number was detected.");
  }
  if (!sections.length && !summaryParts.length && !personal.fullName) {
    warnings.push("No resume content was detected. Try another file or paste the text into a blank CV.");
  }
  if (!rawSectionList.some((section) => section.descriptor.kind !== "contact")) {
    warnings.push("No standard section headings were found. Check the imported content carefully.");
  }
  if (linkedin) {
    warnings.push("LinkedIn layout detected: company names are mapped before job titles.");
  }

  const entries = sections.reduce((count, section) => count + section.entries.length, 0);
  const skills = sections.reduce((count, section) => count + section.skills.length, 0);

  return {
    personal,
    summary: summaryParts.join(" ").replace(/\s+/g, " ").trim(),
    sections,
    warnings: Array.from(new Set(warnings)),
    source: options.source,
    linkedin,
    rawText: raw.slice(0, 60_000),
    stats: {
      lines: lines.length,
      sections: sections.length,
      entries,
      skills,
    },
  };
}

export function importDescriptionToHtml(value: string): string {
  const lines = value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => cleanLine(line))
    .filter(Boolean);
  if (!lines.length) return "";

  const blocks: string[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    blocks.push(`<ul>${bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`);
    bullets = [];
  };

  for (const line of lines) {
    if (BULLET_PREFIX.test(line) || BULLET_GLYPH.test(line)) {
      bullets.push(cleanLine(line.replace(BULLET_PREFIX, "").replace(BULLET_GLYPH, "")));
    } else {
      flush();
      blocks.push(`<p>${escapeHtml(line)}</p>`);
    }
  }
  flush();
  return blocks.join("");
}

export function buildResumeDocument(
  parsed: ParsedResume,
  options: BuildResumeOptions = {},
): ResumeDocument {
  const base = options.base ?? createBlankDocument();
  const included = new Set(
    options.includedSectionIds ?? parsed.sections.filter((section) => section.included).map((section) => section.id),
  );
  const personal: PersonalInfo = {
    ...parsed.personal,
    ...options.personal,
    photo: "",
    summary: (options.summary ?? parsed.summary).trim(),
  };

  const sections: ResumeSection[] = [];
  for (const section of parsed.sections) {
    if (!included.has(section.id)) continue;
    if (section.entries.length) {
      const entries: ResumeEntry[] = section.entries.map((entry) => ({
        id: uid("entry"),
        title: entry.title,
        subtitle: entry.subtitle,
        location: entry.location,
        startDate: entry.startDate,
        endDate: entry.endDate,
        url: entry.url,
        description: importDescriptionToHtml(entry.description),
      }));
      if (!entries.length) continue;
      sections.push({
        id: uid("section"),
        kind: section.kind as Exclude<SectionKind, "skills" | "languages" | "custom">,
        title: section.title,
        visible: true,
        entries,
      });
    } else if (section.skills.length) {
      sections.push({
        id: uid("section"),
        kind: section.kind === "languages" ? "languages" : "skills",
        title: section.title,
        visible: true,
        display: "auto",
        skills: section.skills.map((skill) => ({
          id: uid("skill"),
          name: skill.name,
          level: 3,
          display: "auto",
          description: skill.description,
          category: skill.category,
        })),
      });
    } else if (section.content.trim()) {
      sections.push({
        id: uid("section"),
        kind: "custom",
        title: section.title,
        visible: true,
        content: importDescriptionToHtml(section.content),
      });
    }
  }

  return {
    ...base,
    version: 1,
    template: base.template,
    design: { ...base.design },
    format: { ...base.format },
    personal,
    sections,
    meta: {
      ...base.meta,
      slug: sanitizeSlug(options.recordName || personal.fullName || "imported-cv"),
    },
  };
}
