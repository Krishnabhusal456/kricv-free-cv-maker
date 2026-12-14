import { richTextToPlain } from "@/lib/rich-text";
import type { ResumeDocument } from "@/lib/types";

export type LintSeverity = "high" | "medium" | "low";

export type LintTarget =
  | { kind: "summary" }
  | { kind: "entry"; sectionId: string; entryId: string };

export type LintRuleId =
  | "weak-verb"
  | "passive-voice"
  | "filler"
  | "cliche"
  | "long-line"
  | "no-metric"
  | "repeated-opener"
  | "first-person"
  | "typo"
  | "summary-long";

export interface LintIssue {
  id: string;
  rule: LintRuleId;
  severity: LintSeverity;
  where: string;
  message: string;
  suggestion: string;
  excerpt: string;
  target: LintTarget;
}

export interface LintReport {
  issues: LintIssue[];
  high: number;
  medium: number;
  low: number;
  total: number;
}

export interface LintTextOptions {
  target: LintTarget;
  where: string;
  /** Experience entries should show at least one measurable result. */
  checkMetrics?: boolean;
  /** Experience bullets read better without an explicit "I". */
  checkFirstPerson?: boolean;
  /** Summaries are read as prose, so flag only genuinely long ones. */
  checkSummaryLength?: boolean;
}

const WEAK_PHRASES: Array<[RegExp, string]> = [
  [/\bresponsible for\b/i, "responsible for"],
  [/\bworked on\b/i, "worked on"],
  [/\bduties included\b/i, "duties included"],
  [/\btasked with\b/i, "tasked with"],
  [/\bin charge of\b/i, "in charge of"],
  [/\bassisted (?:with|in)\b/i, "assisted with"],
  [/\bparticipated in\b/i, "participated in"],
  [/\binvolved in\b/i, "involved in"],
  [/\bhelped (?:to\s+)?/i, "helped"],
];

const FILLER_WORDS = [
  "really",
  "very",
  "quite",
  "just",
  "actually",
  "basically",
  "literally",
  "extremely",
  "super",
  "totally",
  "honestly",
  "simply",
];

const CLICHES = [
  "team player",
  "hard worker",
  "detail-oriented",
  "detail oriented",
  "results-driven",
  "results driven",
  "self-starter",
  "go-getter",
  "think outside the box",
  "proven track record",
  "dynamic professional",
  "passionate about",
  "hit the ground running",
  "wear many hats",
  "synergy",
  "leverage",
];

const TYPOS: Record<string, string> = {
  acheive: "achieve",
  accomodate: "accommodate",
  definately: "definitely",
  enviroment: "environment",
  experiance: "experience",
  managment: "management",
  occured: "occurred",
  perfomance: "performance",
  recieve: "receive",
  responsibile: "responsible",
  seperate: "separate",
  sucessful: "successful",
};

const PASSIVE_RE =
  /\b(?:was|were|is|are|been|being)\s+(?:[a-z]+ly\s+)?([a-z]+(?:ed|en))\b/i;

const NUMBER_RE = /\d/;

function shorten(value: string, limit = 150): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).trimEnd()}…`;
}

function splitLines(value: string): string[] {
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-•*–—]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

function lineForMatch(value: string, pattern: RegExp): string {
  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  const match = lines.find((line) => pattern.test(line));
  return shorten(match ?? value);
}

function firstWord(line: string): string {
  return (line.match(/^[A-Za-z][A-Za-z'’-]*/)?.[0] ?? "").toLowerCase();
}

function targetKey(target: LintTarget): string {
  return target.kind === "summary"
    ? "summary"
    : `${target.sectionId}-${target.entryId}`;
}

export function lintText(value: string, options: LintTextOptions): LintIssue[] {
  const clean = value.replace(/\r\n?/g, "\n").trim();
  if (!clean) return [];

  const issues: LintIssue[] = [];
  const lines = splitLines(clean);
  const key = targetKey(options.target);
  const isSummary = options.target.kind === "summary";
  let sequence = 0;

  const add = (
    rule: LintRuleId,
    severity: LintSeverity,
    message: string,
    suggestion: string,
    excerpt: string,
  ) => {
    sequence += 1;
    issues.push({
      id: `${key}:${rule}:${sequence}`,
      rule,
      severity,
      where: options.where,
      message,
      suggestion,
      excerpt: shorten(excerpt),
      target: options.target,
    });
  };

  for (const [pattern, label] of WEAK_PHRASES) {
    if (!pattern.test(clean)) continue;
    add(
      "weak-verb",
      "high",
      `Weak opening phrase: “${label}”.`,
      "Lead with a strong action verb and say what you owned or changed.",
      lineForMatch(clean, pattern),
    );
  }

  const passive = clean.match(PASSIVE_RE);
  if (passive) {
    add(
      "passive-voice",
      "medium",
      `Passive voice: “${passive[0].trim()}”.`,
      "Name the actor and lead with the action instead of “was” or “were”.",
      lineForMatch(clean, PASSIVE_RE),
    );
  }

  const filler = FILLER_WORDS.filter((word) =>
    new RegExp(`\\b${word}\\b`, "i").test(clean),
  );
  if (filler.length) {
    add(
      "filler",
      "low",
      `Filler words: ${filler.map((word) => `“${word}”`).join(", ")}.`,
      "Cut filler so the point lands faster. Keep only words that carry meaning.",
      lineForMatch(clean, new RegExp(`\\b(?:${filler.join("|")})\\b`, "i")),
    );
  }

  const cliches = CLICHES.filter((cliche) =>
    new RegExp(`\\b${cliche.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(clean),
  );
  if (cliches.length) {
    add(
      "cliche",
      "medium",
      `Cliché${cliches.length > 1 ? "s" : ""}: ${cliches
        .map((cliche) => `“${cliche}”`)
        .join(", ")}.`,
      "Replace the label with a specific example or a measurable result.",
      lineForMatch(
        clean,
        new RegExp(
          `\\b(?:${cliches
            .map((cliche) => cliche.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
            .join("|")})\\b`,
          "i",
        ),
      ),
    );
  }

  const longLine = lines.find((line) => {
    const words = line.split(/\s+/).filter(Boolean).length;
    return words > 32 || line.length > 220;
  });
  if (longLine) {
    const words = longLine.split(/\s+/).filter(Boolean).length;
    add(
      "long-line",
      "medium",
      `${isSummary ? "The summary" : "This line"} runs to ${words} words.`,
      isSummary
        ? "Trim it to two or three sentences and cut detail that does not add evidence."
        : "Split it into two shorter bullets or cut detail that does not add evidence.",
      longLine,
    );
  }

  if (options.checkMetrics && lines.length && !NUMBER_RE.test(clean)) {
    add(
      "no-metric",
      "medium",
      "No measurable result in this entry.",
      "Add a number, percentage, scale, or timeframe if you can honestly support it.",
      lines[0],
    );
  }

  const openers = new Map<string, number>();
  for (const line of lines) {
    const word = firstWord(line);
    if (word) openers.set(word, (openers.get(word) ?? 0) + 1);
  }
  const repeated = [...openers.entries()].find(([, count]) => count >= 3);
  if (repeated) {
    add(
      "repeated-opener",
      "low",
      `Three or more lines start with “${repeated[0]}”.`,
      "Vary the opening verbs so each bullet reads as a distinct action.",
      lines.find((line) => firstWord(line) === repeated[0]) ?? lines[0],
    );
  }

  if (options.checkFirstPerson && /(^|\s)I(?=\s|['’])/.test(clean)) {
    add(
      "first-person",
      "low",
      "First-person “I” appears in a CV bullet.",
      "Drop “I” — CV bullets imply the subject and read faster without it.",
      lineForMatch(clean, /(^|\s)I(?=\s|['’])/),
    );
  }

  const typos = Object.entries(TYPOS).filter(([typo]) =>
    new RegExp(`\\b${typo}\\b`, "i").test(clean),
  );
  if (typos.length) {
    add(
      "typo",
      "medium",
      `Possible typo${typos.length > 1 ? "s" : ""}: ${typos
        .map(([typo, fix]) => `“${typo}” → “${fix}”`)
        .join(", ")}.`,
      "Correct the spelling before exporting.",
      lineForMatch(
        clean,
        new RegExp(`\\b(?:${typos.map(([typo]) => typo).join("|")})\\b`, "i"),
      ),
    );
  }

  if (options.checkSummaryLength && clean.length > 600) {
    add(
      "summary-long",
      "medium",
      `The summary is ${clean.length} characters long.`,
      "Trim it to two or three sentences. Recruiters skim the top of the page first.",
      clean,
    );
  }

  return issues;
}

const SEVERITY_ORDER: Record<LintSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function lintResume(document: ResumeDocument): LintReport {
  const issues: LintIssue[] = [];
  const summary = richTextToPlain(document.personal.summary).trim();

  if (summary) {
    issues.push(
      ...lintText(summary, {
        target: { kind: "summary" },
        where: "Professional summary",
        checkSummaryLength: true,
      }),
    );
  }

  for (const section of document.sections) {
    if (!section.visible || !("entries" in section)) continue;
    for (const entry of section.entries) {
      const text = richTextToPlain(entry.description).trim();
      if (!text) continue;
      const where = [section.title.trim() || "Section", entry.title.trim() || entry.subtitle.trim()]
        .filter(Boolean)
        .join(" — ");
      issues.push(
        ...lintText(text, {
          target: { kind: "entry", sectionId: section.id, entryId: entry.id },
          where,
          checkMetrics: section.kind === "experience",
          checkFirstPerson: true,
        }),
      );
    }
  }

  const sorted = issues
    .map((issue, index) => ({ issue, index }))
    .sort(
      (a, b) =>
        SEVERITY_ORDER[a.issue.severity] - SEVERITY_ORDER[b.issue.severity] ||
        a.index - b.index,
    )
    .map(({ issue }) => issue);

  return {
    issues: sorted,
    high: sorted.filter((issue) => issue.severity === "high").length,
    medium: sorted.filter((issue) => issue.severity === "medium").length,
    low: sorted.filter((issue) => issue.severity === "low").length,
    total: sorted.length,
  };
}
