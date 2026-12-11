export type TemplateId =
  | "modern"
  | "professional"
  | "minimal"
  | "classic"
  | "creative"
  | "executive"
  | "ats"
  | "corporate"
  | "editorial"
  | "compact"
  | "tech"
  | "elegant";

export type TemplateCategory =
  | "Modern"
  | "Professional"
  | "Minimal"
  | "Classic"
  | "Creative"
  | "Executive"
  | "ATS-Friendly";

export type FontId =
  | "calibri"
  | "arial"
  | "helvetica"
  | "georgia"
  | "garamond"
  | "cambria"
  | "roboto"
  | "open-sans"
  | "lato"
  | "inter"
  | "times-new-roman"
  | "verdana"
  | "trebuchet-ms"
  | "merriweather"
  | "montserrat";

export type EntrySectionKind =
  | "experience"
  | "education"
  | "projects"
  | "certifications"
  | "awards"
  | "volunteer"
  | "publications"
  | "references";

export type SkillsSectionKind = "skills" | "languages";

export type SectionKind = EntrySectionKind | SkillsSectionKind | "custom";

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photo: string;
  summary: string;
}

export interface ResumeEntry {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  startDate: string;
  endDate: string;
  url: string;
  description: string;
}

export type ProficiencyDisplay = "auto" | "text" | "label" | "bar" | "dots" | "hidden";

export interface ResumeSkill {
  id: string;
  name: string;
  level: number;
  display: ProficiencyDisplay;
  description: string;
}

export interface EntriesSection {
  id: string;
  kind: EntrySectionKind;
  title: string;
  visible: boolean;
  entries: ResumeEntry[];
}

export interface SkillsSection {
  id: string;
  kind: SkillsSectionKind;
  title: string;
  visible: boolean;
  display: ProficiencyDisplay;
  skills: ResumeSkill[];
}

export interface CustomSection {
  id: string;
  kind: "custom";
  title: string;
  visible: boolean;
  content: string;
}

export type ResumeSection = EntriesSection | SkillsSection | CustomSection;

export type LayoutPreference = "auto" | "single" | "sidebar";
export type HeaderPreference = "auto" | "left" | "center" | "banner";
export type PhotoPreference = "auto" | "left" | "right" | "hidden";
export type HeadingCase = "upper" | "title";

export interface DesignSettings {
  fontFamily: FontId;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textColor: string;
  backgroundColor: string;
  accentColor: string;
  secondaryColor: string;
  pageMargin: number;
  sectionSpacing: number;
  contentSpacing: number;
  layout: LayoutPreference;
  headerStyle: HeaderPreference;
  headingCase: HeadingCase;
  photoPosition: PhotoPreference;
}

export interface ResumeMeta {
  slug: string;
}

export interface ResumeDocument {
  version: 1;
  personal: PersonalInfo;
  sections: ResumeSection[];
  design: DesignSettings;
  template: TemplateId;
  meta: ResumeMeta;
}

export type PageLayout = "single" | "sidebar";
export type EffectiveHeaderStyle = "left" | "center" | "banner";

export type SectionHeadingStyle = "rule" | "boxed" | "plain" | "bar" | "underline";
export type SkillsDisplay = "dots" | "bars" | "tags" | "inline";
export type TemplateDensity = "compact" | "normal" | "airy";

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  description: string;
  category: TemplateCategory;
  tag: string;
  layout: PageLayout;
  headerSlot: "header" | "sidebar";
  headerStyle: EffectiveHeaderStyle;
  heading: SectionHeadingStyle;
  skills: SkillsDisplay;
  density: TemplateDensity;
  photo: boolean;
  ats: boolean;
}

export interface FontDefinition {
  id: FontId;
  name: string;
  category: "Sans-serif" | "Serif";
  stack: string;
  note: string;
}

export interface ResumeRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  document: ResumeDocument;
}

export interface ResumeLibrary {
  activeId: string;
  records: ResumeRecord[];
}
