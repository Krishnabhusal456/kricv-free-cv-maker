import type {
  EntriesSection,
  EntrySectionKind,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  SectionKind,
  SkillsSection,
} from "@/lib/types";
import { richTextToPlain } from "@/lib/rich-text";

export interface SectionPreset {
  kind: SectionKind;
  label: string;
  description: string;
  addLabel: string;
  unit: string;
  titleLabel: string;
  subtitleLabel: string;
  titlePlaceholder: string;
  subtitlePlaceholder: string;
  descriptionLabel: string;
  showDates: boolean;
  showLocation: boolean;
  showUrl: boolean;
  bullets: boolean;
}

const ENTRY_PRESET = {
  addLabel: "Add entry",
  unit: "entry",
  titleLabel: "Title",
  subtitleLabel: "Organisation",
  titlePlaceholder: "e.g. Senior Product Designer",
  subtitlePlaceholder: "e.g. Northstar Labs",
  descriptionLabel: "Highlights",
  showDates: true,
  showLocation: true,
  showUrl: false,
  bullets: true,
} as const;

export const SECTION_PRESETS: Record<SectionKind, SectionPreset> = {
  experience: {
    ...ENTRY_PRESET,
    kind: "experience",
    label: "Experience",
    description: "Work history and measurable impact",
    addLabel: "Add role",
    unit: "role",
    titleLabel: "Job title",
    subtitleLabel: "Company",
  },
  education: {
    ...ENTRY_PRESET,
    kind: "education",
    label: "Education",
    description: "Degrees, programs, and training",
    addLabel: "Add education",
    unit: "degree",
    titleLabel: "Degree / program",
    subtitleLabel: "School",
    titlePlaceholder: "e.g. BFA, Interaction Design",
    subtitlePlaceholder: "e.g. California College of the Arts",
    descriptionLabel: "Details",
  },
  projects: {
    ...ENTRY_PRESET,
    kind: "projects",
    label: "Projects",
    description: "Things you have designed or built",
    addLabel: "Add project",
    unit: "project",
    titleLabel: "Project name",
    subtitleLabel: "Tech stack or role",
    titlePlaceholder: "e.g. Atlas Design System",
    subtitlePlaceholder: "e.g. Figma, React",
    showLocation: false,
    showUrl: true,
  },
  certifications: {
    ...ENTRY_PRESET,
    kind: "certifications",
    label: "Certifications",
    description: "Credentials and professional training",
    addLabel: "Add certification",
    unit: "certification",
    titleLabel: "Certification",
    subtitleLabel: "Issuer",
    titlePlaceholder: "e.g. Google UX Design Certificate",
    subtitlePlaceholder: "e.g. Google",
    descriptionLabel: "Details",
    showLocation: false,
  },
  awards: {
    ...ENTRY_PRESET,
    kind: "awards",
    label: "Awards",
    description: "Recognition and achievements",
    addLabel: "Add award",
    unit: "award",
    titleLabel: "Award",
    subtitleLabel: "Issuer",
    titlePlaceholder: "e.g. Best in Show",
    subtitlePlaceholder: "e.g. Interaction Design Awards",
    showLocation: false,
  },
  volunteer: {
    ...ENTRY_PRESET,
    kind: "volunteer",
    label: "Volunteer",
    description: "Community and pro-bono work",
    addLabel: "Add volunteer role",
    unit: "role",
    titleLabel: "Role",
    subtitleLabel: "Organisation",
    titlePlaceholder: "e.g. Mentor",
    subtitlePlaceholder: "e.g. Design for Good",
  },
  publications: {
    ...ENTRY_PRESET,
    kind: "publications",
    label: "Publications",
    description: "Articles, papers, and talks",
    addLabel: "Add publication",
    unit: "publication",
    titleLabel: "Title",
    subtitleLabel: "Publication",
    titlePlaceholder: "e.g. Designing for trust",
    subtitlePlaceholder: "e.g. Smashing Magazine",
    showLocation: false,
    showUrl: true,
  },
  references: {
    ...ENTRY_PRESET,
    kind: "references",
    label: "References",
    description: "People who can vouch for you",
    addLabel: "Add reference",
    unit: "reference",
    titleLabel: "Name",
    subtitleLabel: "Company / role",
    titlePlaceholder: "e.g. Priya Raman",
    subtitlePlaceholder: "e.g. VP Design, Northstar Labs",
    descriptionLabel: "Contact details",
    showDates: false,
    showLocation: false,
    bullets: false,
  },
  skills: {
    ...ENTRY_PRESET,
    kind: "skills",
    label: "Technical Skills",
    description: "Tools, methods, and strengths",
    addLabel: "Add skill",
    unit: "skill",
    titleLabel: "Skill",
    subtitleLabel: "",
    titlePlaceholder: "e.g. Design Systems",
    subtitlePlaceholder: "",
    descriptionLabel: "",
    showDates: false,
    showLocation: false,
    bullets: false,
  },
  languages: {
    ...ENTRY_PRESET,
    kind: "languages",
    label: "Languages",
    description: "Spoken and written languages",
    addLabel: "Add language",
    unit: "language",
    titleLabel: "Language",
    subtitleLabel: "",
    titlePlaceholder: "e.g. Spanish",
    subtitlePlaceholder: "",
    descriptionLabel: "",
    showDates: false,
    showLocation: false,
    bullets: false,
  },
  custom: {
    ...ENTRY_PRESET,
    kind: "custom",
    label: "Custom section",
    description: "Anything else worth sharing",
    addLabel: "Add item",
    unit: "item",
    titleLabel: "Section title",
    subtitleLabel: "",
    titlePlaceholder: "e.g. Awards & recognition",
    subtitlePlaceholder: "",
    descriptionLabel: "Content",
    showDates: false,
    showLocation: false,
    bullets: true,
  },
};

export interface AddSectionOption {
  key: string;
  kind: SectionKind;
  title: string;
  defaultTitle: string;
  description: string;
}

export const ADD_SECTION_OPTIONS: AddSectionOption[] = [
  {
    key: "experience",
    kind: "experience",
    title: "Experience",
    defaultTitle: "Experience",
    description: "Work history and impact",
  },
  {
    key: "education",
    kind: "education",
    title: "Education",
    defaultTitle: "Education",
    description: "Degrees and programs",
  },
  {
    key: "projects",
    kind: "projects",
    title: "Projects",
    defaultTitle: "Projects",
    description: "Things you have built",
  },
  {
    key: "skills",
    kind: "skills",
    title: "Technical skills",
    defaultTitle: "Technical Skills",
    description: "Tools and methods",
  },
  {
    key: "soft-skills",
    kind: "skills",
    title: "Soft skills",
    defaultTitle: "Soft Skills",
    description: "How you work with people",
  },
  {
    key: "languages",
    kind: "languages",
    title: "Languages",
    defaultTitle: "Languages",
    description: "Spoken and written languages",
  },
  {
    key: "certifications",
    kind: "certifications",
    title: "Certifications",
    defaultTitle: "Certifications",
    description: "Credentials and training",
  },
  {
    key: "awards",
    kind: "awards",
    title: "Awards & achievements",
    defaultTitle: "Awards",
    description: "Recognition and wins",
  },
  {
    key: "volunteer",
    kind: "volunteer",
    title: "Volunteer experience",
    defaultTitle: "Volunteer",
    description: "Community and pro-bono work",
  },
  {
    key: "publications",
    kind: "publications",
    title: "Publications",
    defaultTitle: "Publications",
    description: "Articles, papers, and talks",
  },
  {
    key: "references",
    kind: "references",
    title: "References",
    defaultTitle: "References",
    description: "People who can vouch for you",
  },
  {
    key: "custom",
    kind: "custom",
    title: "Custom section",
    defaultTitle: "Custom section",
    description: "Awards, interests, anything",
  },
];

export const SIDEBAR_KINDS: SectionKind[] = ["skills", "languages", "certifications"];

export function isEntrySection(section: ResumeSection): section is EntriesSection {
  return section.kind !== "skills" && section.kind !== "languages" && section.kind !== "custom";
}

export function isSkillsSection(section: ResumeSection): section is SkillsSection {
  return section.kind === "skills" || section.kind === "languages";
}

export function visibleEntries(section: ResumeSection): ResumeEntry[] {
  if (!isEntrySection(section)) return [];
  return section.entries.filter((entry) =>
    [
      entry.title,
      entry.subtitle,
      entry.location,
      entry.startDate,
      entry.endDate,
      entry.url,
      richTextToPlain(entry.description),
    ].some((value) => value.trim().length > 0),
  );
}

export function visibleSkills(section: ResumeSection) {
  if (!isSkillsSection(section)) return [];
  return section.skills.filter((skill) => skill.name.trim().length > 0);
}

export function isSectionEmpty(section: ResumeSection): boolean {
  if (isSkillsSection(section)) return visibleSkills(section).length === 0;
  if (section.kind === "custom") return richTextToPlain(section.content).trim().length === 0;
  return visibleEntries(section).length === 0;
}

export function getVisibleSections(document: ResumeDocument): ResumeSection[] {
  return document.sections.filter((section) => section.visible && !isSectionEmpty(section));
}

export function sectionHasContent(section: ResumeSection): boolean {
  return !isSectionEmpty(section) || section.title.trim().length > 0;
}

export function levelLabel(level: number, kind: "skills" | "languages"): string {
  const safe = Math.max(1, Math.min(5, Math.round(level)));
  if (kind === "languages") {
    return ["Basic", "Conversational", "Professional", "Fluent", "Native"][safe - 1];
  }
  return ["Learning", "Familiar", "Proficient", "Advanced", "Expert"][safe - 1];
}

export function createEntry(kind: EntrySectionKind): ResumeEntry {
  return {
    id: `entry-${Math.random().toString(36).slice(2, 10)}`,
    title: "",
    subtitle: "",
    location: "",
    startDate: "",
    endDate: kind === "experience" || kind === "volunteer" ? "Present" : "",
    url: "",
    description: "",
  };
}
