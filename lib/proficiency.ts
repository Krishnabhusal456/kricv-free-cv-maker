import type {
  ProficiencyDisplay,
  ResumeSkill,
  SkillsSection,
  TemplateDefinition,
} from "@/lib/types";

export const PROFICIENCY_DISPLAYS: ProficiencyDisplay[] = [
  "auto",
  "text",
  "label",
  "bar",
  "dots",
  "hidden",
];

export interface ProficiencyOption {
  value: ProficiencyDisplay;
  label: string;
  description: string;
}

export const PROFICIENCY_OPTIONS: Record<"skills" | "languages", ProficiencyOption[]> = {
  skills: [
    {
      value: "auto",
      label: "Template default",
      description: "Follow the selected template.",
    },
    {
      value: "text",
      label: "Name only",
      description: "Show the skill name without a level.",
    },
    {
      value: "label",
      label: "Name + level",
      description: "Write the level beside the skill name.",
    },
    {
      value: "bar",
      label: "Progress bar",
      description: "Show a horizontal proficiency bar.",
    },
    {
      value: "dots",
      label: "Dot indicators",
      description: "Show five proficiency dots.",
    },
    {
      value: "hidden",
      label: "Hide level",
      description: "Keep the level saved but hide it on the CV.",
    },
  ],
  languages: [
    {
      value: "auto",
      label: "Template default",
      description: "Follow the selected template.",
    },
    {
      value: "text",
      label: "Text only",
      description: "Show just the language name.",
    },
    {
      value: "label",
      label: "Name + proficiency",
      description: "Write the proficiency beside the language.",
    },
    {
      value: "bar",
      label: "Progress bar",
      description: "Show a horizontal proficiency bar.",
    },
    {
      value: "dots",
      label: "Dot indicators",
      description: "Show five proficiency dots.",
    },
    {
      value: "hidden",
      label: "Hide proficiency",
      description: "Keep the proficiency saved but hide it on the CV.",
    },
  ],
};

export function resolveSkillDisplay(
  section: SkillsSection,
  skill: ResumeSkill,
  template: TemplateDefinition,
): ProficiencyDisplay {
  if (skill.display !== "auto") return skill.display;
  if (section.display !== "auto") return section.display;
  if (section.kind === "languages") return "label";

  switch (template.skills) {
    case "bars":
      return "bar";
    case "dots":
      return "dots";
    case "tags":
    case "inline":
      return "text";
    default:
      return "text";
  }
}

export function displayUsesLevel(display: ProficiencyDisplay): boolean {
  return display === "label" || display === "bar" || display === "dots";
}

export function hasSkillDisplayOverrides(section: SkillsSection): boolean {
  return (
    section.display !== "auto" ||
    section.skills.some(
      (skill) => skill.display !== "auto" || skill.description.trim().length > 0,
    )
  );
}
