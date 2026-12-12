import type {
  DesignSettings,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  ResumeSkill,
  SectionKind,
  TemplateId,
} from "@/lib/types";

export type SaveState = "idle" | "saving" | "saved" | "error";

export type EditorTab = "content" | "design" | "templates";

export type MobileView = "edit" | "preview";

export interface SectionActions {
  onUpdateSection: (sectionId: string, updater: (section: ResumeSection) => ResumeSection) => void;
  onAddEntry: (sectionId: string) => void;
  onUpdateEntry: (sectionId: string, entryId: string, patch: Partial<ResumeEntry>) => void;
  onRemoveEntry: (sectionId: string, entryId: string) => void;
  onAddSkill: (sectionId: string) => void;
  onUpdateSkill: (sectionId: string, skillId: string, patch: Partial<ResumeSkill>) => void;
  onRemoveSkill: (sectionId: string, skillId: string) => void;
  onToggleSection: (sectionId: string) => void;
  onRemoveSection: (sectionId: string) => void;
}

export interface EditorActions extends SectionActions {
  onUpdatePersonal: (field: keyof ResumeDocument["personal"], value: string) => void;
  onUpdateDesign: (patch: Partial<DesignSettings>) => void;
  onSetTemplate: (template: TemplateId) => void;
  onAddSection: (kind: SectionKind, defaultTitle?: string) => string;
  onReorderSections: (activeId: string, overId: string) => void;
  onResetDesign: () => void;
}
