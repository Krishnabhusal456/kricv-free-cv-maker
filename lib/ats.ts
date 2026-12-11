import { richTextToPlain } from "@/lib/rich-text";
import type { ResumeDocument } from "@/lib/types";

export interface AtsAnalysis {
  score: number;
  matched: string[];
  missing: string[];
  keywords: string[];
  cvWordCount: number;
}

const STOP_WORDS = new Set(
  `a about above after again against all am an and any are as at be because been before being below
  between both but by can cannot could did do does doing down during each few for from further had
  has have having he her here hers herself him himself his how i if in into is it its itself just me
  more most my myself no nor not now of off on once only or other our ours ourselves out over own same
  she should so some such than that the their theirs them themselves then there these they this those
  through to too under until up very was we were what when where which while who whom why will with
  would you your yours yourself yourselves
  ability able across actively also candidate candidates company consideration considered create
  creating demonstrated desire diverse equal employer encourage ensure environment excellent experience
  experienced expressions great help high ideal including inclusive individual job join knowledge look
  looking make making many motivated must new offer opportunity opportunities passion passionate people
  please plus position preferred preferred qualifications provide provided role roles salary skills
  strong successfully team teams thank three two type understanding use used using various want we well
  will within work working world year years your
  benefits bonus career development flexible full-time part-time remote hybrid onsite office
  apply application applications applicants hiring interview interviews manager director senior junior
  lead leading responsibilities responsibility requirements required require requires qualifications
  description duties day days week weeks month months time full time
  essential partner improve improving build building built deliver delivering drive driving
  execute executing maintain maintaining perform performing proven reliable
  `.split(/\s+/),
);

const SHORT_ALLOWED = new Set([
  "ai",
  "bi",
  "c",
  "ci",
  "cs",
  "cx",
  "db",
  "go",
  "hr",
  "it",
  "js",
  "ml",
  "qa",
  "r",
  "seo",
  "sql",
  "ui",
  "ux",
]);

const TOKEN_RE = /[a-zA-Z][a-zA-Z0-9+#.'/-]*/g;

const CANONICAL_TOKENS: Record<string, string> = {
  api: "API",
  apis: "API",
  aws: "AWS",
  azure: "Azure",
  b2b: "B2B",
  b2c: "B2C",
  ci: "CI",
  "ci/cd": "CI/CD",
  crm: "CRM",
  css: "CSS",
  devops: "DevOps",
  docker: "Docker",
  erp: "ERP",
  figma: "Figma",
  gcp: "GCP",
  github: "GitHub",
  gitlab: "GitLab",
  graphql: "GraphQL",
  html: "HTML",
  javascript: "JavaScript",
  jira: "Jira",
  kpi: "KPI",
  kpis: "KPI",
  kubernetes: "Kubernetes",
  mysql: "MySQL",
  "node.js": "Node.js",
  nosql: "NoSQL",
  postgres: "Postgres",
  postgresql: "PostgreSQL",
  react: "React",
  rest: "REST",
  saas: "SaaS",
  scrum: "Scrum",
  seo: "SEO",
  sql: "SQL",
  typescript: "TypeScript",
  ui: "UI",
  ux: "UX",
};

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[^a-z0-9]+/, "")
    .replace(/[.,;:'/-]+$/, "");
}

function tokenize(value: string): string[] {
  return (value.match(TOKEN_RE) ?? [])
    .map(normalizeToken)
    .filter((token) => {
      if (!token) return false;
      if (token.length < 2 && !SHORT_ALLOWED.has(token)) return false;
      if (/^\d+$/.test(token)) return false;
      return !STOP_WORDS.has(token);
    })
    .map((token) => CANONICAL_TOKENS[token] ?? token);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsKeyword(haystack: string, keyword: string): boolean {
  if (!keyword) return false;
  const plural = !keyword.includes(" ") && /[a-z]$/i.test(keyword) ? "(?:s|es)?" : "";
  return new RegExp(
    `(^|[^a-z0-9])${escapeRegExp(keyword)}${plural}([^a-z0-9]|$)`,
    "i",
  ).test(haystack);
}

export function documentText(document: ResumeDocument): string {
  const { personal } = document;
  const parts: string[] = [
    personal.fullName,
    personal.jobTitle,
    personal.email,
    personal.location,
    personal.website,
    personal.linkedin,
    personal.github,
    richTextToPlain(personal.summary),
  ];

  for (const section of document.sections) {
    if (!section.visible) continue;
    parts.push(section.title);
    if (section.kind === "skills" || section.kind === "languages") {
      for (const skill of section.skills) {
        parts.push(skill.name, richTextToPlain(skill.description));
      }
      continue;
    }
    if (section.kind === "custom") {
      parts.push(richTextToPlain(section.content));
      continue;
    }
    if (!("entries" in section)) continue;
    for (const entry of section.entries) {
      parts.push(
        entry.title,
        entry.subtitle,
        entry.location,
        richTextToPlain(entry.description),
        entry.url,
      );
    }
  }

  return parts.filter(Boolean).join("\n");
}

export function extractKeywords(jobDescription: string, limit = 18): string[] {
  const tokens = tokenize(jobDescription);
  if (!tokens.length) return [];

  const singleScores = new Map<string, number>();
  const bigramScores = new Map<string, number>();

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    singleScores.set(token, (singleScores.get(token) ?? 0) + 1);
    const next = tokens[index + 1];
    if (next && next !== token) {
      const bigram = `${token} ${next}`;
      // Phrases must carry more signal than a single word.
      bigramScores.set(bigram, (bigramScores.get(bigram) ?? 0) + 2.2);
    }
  }

  const ranked = [
    ...[...singleScores.entries()].map(([keyword, score]) => ({ keyword, score })),
    ...[...bigramScores.entries()]
      .filter(([, score]) => score >= 4.4)
      .map(([keyword, score]) => ({ keyword, score })),
  ].sort((a, b) => b.score - a.score || a.keyword.localeCompare(b.keyword));

  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const { keyword } of ranked) {
    // Skip a phrase when an identical single keyword already covers it.
    if (seen.has(keyword)) continue;
    seen.add(keyword);
    keywords.push(keyword);
    if (keywords.length >= limit) break;
  }

  return keywords;
}

export function analyzeAts(document: ResumeDocument, jobDescription: string): AtsAnalysis {
  const cvText = documentText(document);
  const keywords = extractKeywords(jobDescription);
  const matched: string[] = [];
  const missing: string[] = [];

  for (const keyword of keywords) {
    if (containsKeyword(cvText, keyword)) matched.push(keyword);
    else missing.push(keyword);
  }

  return {
    score: keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0,
    matched,
    missing,
    keywords,
    cvWordCount: cvText.split(/\s+/).filter(Boolean).length,
  };
}

const JD_PREFIX = "vitae:ats:v1:";

export function readJobDescription(recordId: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(`${JD_PREFIX}${recordId}`) ?? "";
  } catch {
    return "";
  }
}

export function saveJobDescription(recordId: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    if (value.trim()) window.localStorage.setItem(`${JD_PREFIX}${recordId}`, value);
    else window.localStorage.removeItem(`${JD_PREFIX}${recordId}`);
  } catch {
    // Storage is optional here; the checker still works for this session.
  }
}
