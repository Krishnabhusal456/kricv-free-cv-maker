import { richTextToPlain } from "@/lib/rich-text";
import type { ResumeDocument, ResumeSection } from "@/lib/types";

export type ChecklistTarget =
  | { kind: "personal" }
  | { kind: "summary" }
  | { kind: "section"; sectionId: string; entryId?: string };

export interface ChecklistItem {
  id: string;
  label: string;
  hint: string;
  done: boolean;
  weight: number;
  optional?: boolean;
  target?: ChecklistTarget;
}

export interface ResumeChecklist {
  items: ChecklistItem[];
  score: number;
  done: number;
  total: number;
  coreDone: number;
  coreTotal: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function contentLines(value: string): string[] {
  return richTextToPlain(value)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-•*–—]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

function hasContent(text: string): boolean {
  return richTextToPlain(text).trim().length > 0;
}

function sectionEnabled(section: ResumeSection, kind: ResumeSection["kind"]): boolean {
  return section.kind === kind && section.visible;
}

export function buildChecklist(document: ResumeDocument): ResumeChecklist {
  const { personal, sections } = document;
  const summary = richTextToPlain(personal.summary).trim();
  const experienceSections = sections.filter(
    (section) => sectionEnabled(section, "experience") && "entries" in section,
  );
  const experienceEntries = experienceSections.flatMap((section) =>
    "entries" in section ? section.entries : [],
  );
  const completeEntries = experienceEntries.filter(
    (entry) => entry.title.trim().length > 0 && hasContent(entry.description),
  );
  const bulletCount = experienceEntries.reduce(
    (count, entry) => count + contentLines(entry.description).length,
    0,
  );
  const hasMetric = experienceEntries.some((entry) => /\d/.test(richTextToPlain(entry.description)));
  const datedEntries = experienceEntries.filter((entry) =>
    [entry.title, entry.subtitle, entry.startDate, entry.endDate, entry.description].some((value) =>
      value.trim(),
    ),
  );
  const datesComplete =
    datedEntries.length > 0 &&
    datedEntries.every((entry) => entry.startDate.trim() && entry.endDate.trim());

  const skillsSection = sections.find((section) => sectionEnabled(section, "skills"));
  const skills = skillsSection && "skills" in skillsSection ? skillsSection.skills : [];
  const skillNames = skills.filter((skill) => skill.name.trim().length > 0);
  const uniqueSkills = new Set(skillNames.map((skill) => skill.name.trim().toLowerCase()));

  const education = sections.find(
    (section) => sectionEnabled(section, "education") && "entries" in section,
  );
  const hasEducation =
    education && "entries" in education
      ? education.entries.some((entry) => entry.title.trim().length > 0)
      : false;

  const hasLink = [personal.website, personal.linkedin, personal.github].some(
    (value) => value.trim().length > 0,
  );

  const experienceSection = experienceSections[0];
  const experienceTarget: ChecklistTarget | undefined =
    experienceSection && "entries" in experienceSection
      ? {
          kind: "section",
          sectionId: experienceSection.id,
          entryId: completeEntries[0]?.id,
        }
      : undefined;

  const items: ChecklistItem[] = [
    {
      id: "name",
      label: "Full name",
      hint: "Add the name you want recruiters to see at the top.",
      done: personal.fullName.trim().length > 1,
      weight: 3,
      target: { kind: "personal" },
    },
    {
      id: "title",
      label: "Target job title",
      hint: "Match the role you are applying for, not your current title.",
      done: personal.jobTitle.trim().length > 1,
      weight: 2,
      target: { kind: "personal" },
    },
    {
      id: "email",
      label: "Email address",
      hint: "Use an address you check often.",
      done: EMAIL_RE.test(personal.email.trim()),
      weight: 2,
      target: { kind: "personal" },
    },
    {
      id: "phone",
      label: "Phone number",
      hint: "Include a number recruiters can actually reach.",
      done: personal.phone.replace(/\D/g, "").length >= 7,
      weight: 1,
      target: { kind: "personal" },
    },
    {
      id: "location",
      label: "Location",
      hint: "City and country are enough; a full street address is not needed.",
      done: personal.location.trim().length > 1,
      weight: 1,
      target: { kind: "personal" },
    },
    {
      id: "summary",
      label: "Professional summary",
      hint: "Two or three sentences on your focus, experience, and impact.",
      done: summary.length >= 80,
      weight: 3,
      target: { kind: "summary" },
    },
    {
      id: "experience",
      label: "At least one complete role",
      hint: "A job title plus a few lines about what you did.",
      done: completeEntries.length > 0,
      weight: 3,
      target: experienceTarget,
    },
    {
      id: "bullets",
      label: "Three or more achievement bullets",
      hint: "Describe outcomes, not only duties.",
      done: bulletCount >= 3,
      weight: 2,
      target: experienceTarget,
    },
    {
      id: "metric",
      label: "At least one measurable result",
      hint: "A percentage, count, timeframe, or scale makes impact concrete.",
      done: hasMetric,
      weight: 2,
      target: experienceTarget,
    },
    {
      id: "skills",
      label: "Five or more relevant skills",
      hint: "Use terms that also appear in the job description.",
      done: uniqueSkills.size >= 5,
      weight: 2,
      target: skillsSection
        ? { kind: "section", sectionId: skillsSection.id }
        : undefined,
    },
    {
      id: "dates",
      label: "Dates on every role",
      hint: "Use month and year, and end current roles with “Present”.",
      done: datesComplete,
      weight: 1,
      target: experienceTarget,
    },
    {
      id: "education",
      label: "Education or training",
      hint: "Optional when your experience already carries the story.",
      done: hasEducation,
      weight: 1,
      optional: true,
      target: education ? { kind: "section", sectionId: education.id } : undefined,
    },
    {
      id: "link",
      label: "A link to your work or profile",
      hint: "Optional, but a portfolio, LinkedIn, or GitHub can add context.",
      done: hasLink,
      weight: 1,
      optional: true,
      target: { kind: "personal" },
    },
  ];

  const core = items.filter((item) => !item.optional);
  const coreWeight = core.reduce((total, item) => total + item.weight, 0);
  const doneWeight = core
    .filter((item) => item.done)
    .reduce((total, item) => total + item.weight, 0);

  return {
    items,
    score: coreWeight ? Math.round((doneWeight / coreWeight) * 100) : 100,
    done: items.filter((item) => item.done).length,
    total: items.length,
    coreDone: core.filter((item) => item.done).length,
    coreTotal: core.length,
  };
}

export function checklistScore(document: ResumeDocument): number {
  return buildChecklist(document).score;
}
