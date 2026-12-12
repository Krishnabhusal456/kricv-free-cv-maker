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
  | "elegant"
  | "institutional"
  | "classic-pro"
  | "modern-sidebar"
  | "minimal-ats"
  | "executive-serif"
  | "creative-accent"
  | "compact-one-page"
  | "corporate-blue"
  | "academic"
  | "swiss-grid"
  | "timeline-pro"
  | "bold-type"
  | "profile-focus"
  | "infographic"
  | "developer"
  | "portfolio-showcase"
  | "asymmetric-split"
  | "monochrome-editorial"
  | "signature-elegance";

export type TemplateCategory =
  | "Modern"
  | "Professional"
  | "Minimal"
  | "Classic"
  | "Creative"
  | "Executive"
  | "Academic"
  | "Technology"
  | "Elegant"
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
  /** Optional group label used by the Format panel's category columns. */
  category?: string;
}

export type PageSize = "a4" | "letter";
export type DisplayUnit = "in" | "mm" | "pt";
export type DateFormat =
  | "MM.YYYY"
  | "MMM YYYY"
  | "Month YYYY"
  | "YYYY-MM"
  | "DD.MM.YYYY"
  | "YYYY";
export type HeaderAlign = "left" | "center" | "right";
export type SideAlign = "left" | "right";
export type SkillsLayout = "inline" | "columns";
export type SkillsCategoryLayout = "inline" | "category-columns";
export type EducationOrder =
  | "institution-degree-year"
  | "institution-degree"
  | "institution-year-degree"
  | "year-institution-degree";
export type EducationLayout = "stacked" | "inline";

/**
 * One object owns every format decision. Page margins are stored in inches,
 * gaps and padding in points, and the display unit is presentation only.
 */
export interface FormatSettings {
  pageSize: PageSize;
  unit: DisplayUnit;
  headerFooter: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  sectionGap: number;
  titleGap: number;
  blockGap: number;
  blockPadding: number;
  linkMargins: boolean;
  dateFormat: DateFormat;
  headerAlign: HeaderAlign;
  dateAlign: SideAlign;
  locationAlign: SideAlign;
  bulletPrefix: boolean;
  skillsLayout: SkillsLayout;
  skillColumns: number;
  skillsCategoryLayout: SkillsCategoryLayout;
  skillCategoryColumns: number;
  educationOrder: EducationOrder;
  educationLayout: EducationLayout;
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
  format: FormatSettings;
  template: TemplateId;
  meta: ResumeMeta;
}

export type PageLayout = "single" | "sidebar";
export type EffectiveHeaderStyle = "left" | "center" | "banner";

export type SectionHeadingStyle = "rule" | "boxed" | "plain" | "bar" | "underline";
export type SkillsDisplay = "dots" | "bars" | "tags" | "inline";
export type TemplateDensity = "compact" | "normal" | "airy";
export type ContactPresentation = "inline" | "stack" | "labeled";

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
  /** Optional contact treatment; defaults to the layout's usual pattern. */
  contactStyle?: ContactPresentation;
  /** Share of the page reserved for a sidebar column; defaults to PAGE_SIDE_RATIO. */
  sideRatio?: number;
  /** Side of the page the sidebar sits on; defaults to the left. */
  sidePosition?: "left" | "right";
  /** Optional section arrangement that is part of the template's design. */
  sectionOrder?: "default" | "education-first" | "experience-education" | "projects-first";
  /** Show a leading number beside each section heading. */
  numbered?: boolean;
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
