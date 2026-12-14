"use client";

import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  ChevronDown,
  Eye,
  EyeOff,
  Folder,
  GraduationCap,
  GripVertical,
  Heart,
  Languages,
  Plus,
  Settings2,
  Trash2,
  UserRound,
  Wrench,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { InputField } from "@/components/ui/Field";
import { ExamplesMenu } from "@/components/editor/ExamplesMenu";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { WritingTips } from "@/components/editor/WritingTips";
import { ROLE_EXAMPLES } from "@/lib/examples";
import { PROFICIENCY_OPTIONS } from "@/lib/proficiency";
import { plainTextToRichHtml, richTextToPlain } from "@/lib/rich-text";
import { SECTION_PRESETS, isEntrySection, isSkillsSection, levelLabel } from "@/lib/sections";
import { SECTION_WRITING_TIPS } from "@/lib/writing-tips";
import type {
  EntriesSection,
  ProficiencyDisplay,
  ResumeEntry,
  ResumeSection,
  ResumeSkill,
  SectionKind,
  SkillsSection,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const SECTION_ICONS: Record<SectionKind, typeof Briefcase> = {
  experience: Briefcase,
  education: GraduationCap,
  projects: Folder,
  certifications: Award,
  awards: Award,
  volunteer: Heart,
  publications: BookOpen,
  references: UserRound,
  skills: Wrench,
  languages: Languages,
  custom: AlignLeft,
};

const LEVEL_OPTIONS: Record<"skills" | "languages", Array<{ value: number; label: string }>> = {
  skills: [
    { value: 5, label: "Expert" },
    { value: 4, label: "Advanced" },
    { value: 3, label: "Proficient" },
    { value: 2, label: "Familiar" },
    { value: 1, label: "Learning" },
  ],
  languages: [
    { value: 5, label: "Native" },
    { value: 4, label: "Fluent" },
    { value: 3, label: "Professional" },
    { value: 2, label: "Conversational" },
    { value: 1, label: "Basic" },
  ],
};

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function sectionCount(section: ResumeSection): string {
  const preset = SECTION_PRESETS[section.kind];
  if (isSkillsSection(section)) {
    const count = section.skills.filter((skill) => skill.name.trim()).length;
    return `${count} ${count === 1 ? preset.unit : `${preset.unit}s`}`;
  }
  if (section.kind === "custom") return "Freeform section";
  const count = section.entries.filter((entry) =>
    [
      entry.title,
      entry.subtitle,
      richTextToPlain(entry.description),
      entry.startDate,
      entry.endDate,
    ].some((value) => value.trim()),
  ).length;
  if (count === 0) return "Empty section";
  return `${count} ${count === 1 ? preset.unit : `${preset.unit}s`}`;
}

function SectionIcon({ kind, className }: { kind: SectionKind; className?: string }) {
  const Icon = SECTION_ICONS[kind];
  return <Icon className={className} strokeWidth={1.9} />;
}

function EntryFields({
  section,
  entry,
  onChange,
  onRemove,
  onMove,
  index,
  total,
}: {
  section: EntriesSection;
  entry: ResumeEntry;
  onChange: (patch: Partial<ResumeEntry>) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
  index: number;
  total: number;
}) {
  const preset = SECTION_PRESETS[section.kind];

  return (
    <div
      id={`editor-entry-${entry.id}`}
      className="scroll-mt-4 rounded-[10px] border border-line bg-[#fbfcfe] p-3"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[9.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
          {preset.unit} {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="flex size-6 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft disabled:pointer-events-none disabled:opacity-35"
            aria-label={`Move ${preset.unit} ${index + 1} up`}
            title="Move up"
          >
            <ArrowUp className="size-3.5" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="flex size-6 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft disabled:pointer-events-none disabled:opacity-35"
            aria-label={`Move ${preset.unit} ${index + 1} down`}
            title="Move down"
          >
            <ArrowDown className="size-3.5" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="flex size-6 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
            aria-label={`Remove ${preset.unit} ${index + 1}`}
            title="Remove item"
          >
            <Trash2 className="size-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <InputField
          label={preset.titleLabel}
          placeholder={preset.titlePlaceholder}
          value={entry.title}
          onChange={(event) => onChange({ title: event.target.value })}
          containerClassName="sm:col-span-2"
        />
        {preset.subtitleLabel && (
          <InputField
            label={preset.subtitleLabel}
            placeholder={preset.subtitlePlaceholder}
            value={entry.subtitle}
            onChange={(event) => onChange({ subtitle: event.target.value })}
            containerClassName="sm:col-span-2"
          />
        )}
        {preset.showDates && (
          <>
            <InputField
              label="Start"
              placeholder={section.kind === "projects" ? "2023" : "Mar 2022"}
              value={entry.startDate}
              onChange={(event) => onChange({ startDate: event.target.value })}
            />
            <InputField
              label="End"
              placeholder={section.kind === "experience" || section.kind === "volunteer" ? "Present" : "Optional"}
              value={entry.endDate}
              onChange={(event) => onChange({ endDate: event.target.value })}
            />
          </>
        )}
        {preset.showLocation && (
          <InputField
            label="Location"
            placeholder="e.g. San Francisco, CA"
            value={entry.location}
            onChange={(event) => onChange({ location: event.target.value })}
            containerClassName="sm:col-span-2"
          />
        )}
        {preset.showUrl && (
          <InputField
            label="Link"
            placeholder="e.g. project.com"
            value={entry.url}
            onChange={(event) => onChange({ url: event.target.value })}
            containerClassName="sm:col-span-2"
          />
        )}
        {preset.descriptionLabel && (
          <RichTextEditor
            label={preset.descriptionLabel}
            hint={preset.bullets ? "Enter starts a new bullet" : "Optional"}
            placeholder={
              preset.bullets
                ? "Start with an action verb — and include a measurable result."
                : "A short note, citation, or contact detail."
            }
            value={entry.description}
            onChange={(value) => onChange({ description: value })}
            rows={preset.bullets ? 3 : 2}
            asList={preset.bullets}
            containerClassName="sm:col-span-2"
            action={
              preset.bullets && section.kind === "experience" ? (
                <ExamplesMenu
                  label="Bullet examples"
                  title="Experience bullet examples"
                  items={ROLE_EXAMPLES.map((role) => ({
                    label: role.label,
                    text: role.bullets.join("\n"),
                  }))}
                  onPick={(text) =>
                    onChange({
                      description: plainTextToRichHtml(text, { asList: true }),
                    })
                  }
                />
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}

function EntriesEditor({
  section,
  onAddEntry,
  onUpdateEntry,
  onRemoveEntry,
  onReorderEntry,
}: {
  section: EntriesSection;
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, patch: Partial<ResumeEntry>) => void;
  onRemoveEntry: (entryId: string) => void;
  onReorderEntry: (entryId: string, direction: -1 | 1) => void;
}) {
  const preset = SECTION_PRESETS[section.kind];

  return (
    <div className="flex flex-col gap-2.5">
      {section.entries.map((entry, index) => (
        <EntryFields
          key={entry.id}
          section={section}
          entry={entry}
          index={index}
          total={section.entries.length}
          onChange={(patch) => onUpdateEntry(entry.id, patch)}
          onRemove={() => onRemoveEntry(entry.id)}
          onMove={(direction) => onReorderEntry(entry.id, direction)}
        />
      ))}

      {section.entries.length === 0 && (
        <p className="rounded-lg border border-dashed border-[#cbd5e1] px-3 py-4 text-center text-[11px] text-[#64748b]">
          This section is empty. Add your first {preset.unit} below.
        </p>
      )}

      <button
        type="button"
        onClick={onAddEntry}
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] text-[11.5px] font-medium text-muted transition-colors hover:border-rust/45 hover:bg-rust-soft/50 hover:text-rust"
      >
        <Plus className="size-3.5" strokeWidth={2} />
        {preset.addLabel}
      </button>
    </div>
  );
}

function SkillsEditor({
  section,
  onAddSkill,
  onUpdateSkill,
  onRemoveSkill,
  onReorderSkill,
  onUpdateSection,
}: {
  section: SkillsSection;
  onAddSkill: () => void;
  onUpdateSkill: (skillId: string, patch: Partial<ResumeSkill>) => void;
  onRemoveSkill: (skillId: string) => void;
  onReorderSkill: (skillId: string, direction: -1 | 1) => void;
  onUpdateSection: (updater: (section: ResumeSection) => ResumeSection) => void;
}) {
  const preset = SECTION_PRESETS[section.kind];
  const isLanguage = section.kind === "languages";
  const levelOptions = LEVEL_OPTIONS[section.kind];
  const displayOptions = PROFICIENCY_OPTIONS[section.kind];
  const [openSkillId, setOpenSkillId] = useState<string | null>(null);
  const sectionDisplayDescription =
    displayOptions.find((option) => option.value === section.display)?.description ?? "";

  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-lg border border-line bg-[#fbfcfe] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-ink">How levels appear</p>
            <p className="mt-0.5 text-[10px] leading-snug text-[#64748b]">
              Set a default here, then fine-tune any single item.
            </p>
          </div>
          <select
            aria-label={`Default display for ${section.title || preset.label}`}
            className="field-input h-8 min-h-0 w-[9.2rem] shrink-0 py-1 pr-6 pl-2 text-[10.5px]"
            value={section.display}
            onChange={(event) =>
              onUpdateSection((current) =>
                isSkillsSection(current)
                  ? { ...current, display: event.target.value as ProficiencyDisplay }
                  : current,
              )
            }
          >
            {displayOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-[#64748b]">
          {sectionDisplayDescription} Switching styles never changes the saved level.
        </p>
      </div>

      {section.skills.map((skill, index) => {
        const displayOption = displayOptions.find((option) => option.value === skill.display);
        const expanded = openSkillId === skill.id;
        const itemLabel = skill.name || `${preset.unit} ${index + 1}`;

        return (
          <div key={skill.id} className="rounded-lg">
            <div className="flex items-center gap-1.5">
              <input
                aria-label={`${preset.titleLabel} ${index + 1}`}
                className="field-input h-9 min-h-0 flex-1 py-1.5 text-[12px]"
                placeholder={isLanguage ? "e.g. Spanish" : "e.g. Design Systems"}
                value={skill.name}
                onChange={(event) => onUpdateSkill(skill.id, { name: event.target.value })}
              />
              <select
                aria-label={`${isLanguage ? "Proficiency" : "Level"} for ${skill.name || `${preset.unit} ${index + 1}`}`}
                className="field-input h-9 min-h-0 w-[7.4rem] shrink-0 py-1.5 pr-6 pl-2 text-[11px]"
                value={skill.level}
                onChange={(event) => onUpdateSkill(skill.id, { level: Number(event.target.value) })}
              >
                {levelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setOpenSkillId(expanded ? null : skill.id)}
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft",
                  expanded && "bg-[#f1f5f9] text-rust",
                  skill.description.trim() && !expanded && "text-rust",
                )}
                aria-label={`Display options for ${itemLabel}`}
                aria-expanded={expanded}
                title="Display and description"
              >
                <Settings2 className="size-3.5" strokeWidth={1.8} />
              </button>
              <div className="flex shrink-0 flex-col">
                <button
                  type="button"
                  onClick={() => onReorderSkill(skill.id, -1)}
                  disabled={index === 0}
                  className="flex h-4 w-6 items-center justify-center rounded-sm text-[#64748b] hover:bg-[#f1f5f9] hover:text-ink-soft disabled:pointer-events-none disabled:opacity-30"
                  aria-label={`Move ${itemLabel} up`}
                  title="Move up"
                >
                  <ArrowUp className="size-3" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => onReorderSkill(skill.id, 1)}
                  disabled={index === section.skills.length - 1}
                  className="flex h-4 w-6 items-center justify-center rounded-sm text-[#64748b] hover:bg-[#f1f5f9] hover:text-ink-soft disabled:pointer-events-none disabled:opacity-30"
                  aria-label={`Move ${itemLabel} down`}
                  title="Move down"
                >
                  <ArrowDown className="size-3" strokeWidth={2} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onRemoveSkill(skill.id)}
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                aria-label={`Remove ${itemLabel}`}
                title="Remove item"
              >
                <Trash2 className="size-3.5" strokeWidth={1.8} />
              </button>
            </div>

            {expanded && (
              <div className="mt-1.5 rounded-[10px] border border-[#cbd5e1] bg-white p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.12em] text-[#64748b] uppercase">
                    Display for this {preset.unit}
                  </span>
                  <select
                    aria-label={`Display style for ${itemLabel}`}
                    className="field-input h-8 min-h-0 w-[9.2rem] shrink-0 py-1 pr-6 pl-2 text-[10.5px]"
                    value={skill.display}
                    onChange={(event) =>
                      onUpdateSkill(skill.id, {
                        display: event.target.value as ProficiencyDisplay,
                      })
                    }
                  >
                    {displayOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-[#64748b]">
                  {displayOption?.description ?? ""} The saved level stays at{" "}
                  {levelLabel(skill.level, section.kind)}.
                </p>
                <div className="mt-2">
                  <RichTextEditor
                    compact
                    label="Description"
                    hint="Optional"
                    placeholder={
                      isLanguage
                        ? "e.g. Used daily in client work across Europe."
                        : "e.g. Led the migration to a shared component library."
                    }
                    value={skill.description}
                    onChange={(value) => onUpdateSkill(skill.id, { description: value })}
                    rows={2}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}

      {section.skills.length === 0 && (
        <p className="rounded-lg border border-dashed border-[#cbd5e1] px-3 py-4 text-center text-[11px] text-[#64748b]">
          {isLanguage
            ? "Add the languages you speak and your comfort level."
            : "Add the tools and strengths you want to be known for."}
        </p>
      )}

      <p className="text-[10.5px] leading-relaxed text-[#64748b]">
        {isLanguage
          ? "Pick words, bars, dots, or hide the proficiency for each language."
          : `Levels read as ${levelLabel(5, "skills")} down to ${levelLabel(1, "skills")}. Use the sliders button to set a display style or add a description.`}
      </p>

      <button
        type="button"
        onClick={onAddSkill}
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] text-[11.5px] font-medium text-muted transition-colors hover:border-rust/45 hover:bg-rust-soft/50 hover:text-rust"
      >
        <Plus className="size-3.5" strokeWidth={2} />
        {preset.addLabel}
      </button>
    </div>
  );
}

export function SectionCard({
  section,
  expanded,
  onToggleExpanded,
  onToggleVisible,
  onRemove,
  onMoveSection,
  onUpdateSection,
  onAddEntry,
  onUpdateEntry,
  onRemoveEntry,
  onAddSkill,
  onUpdateSkill,
  onRemoveSkill,
}: {
  section: ResumeSection;
  expanded: boolean;
  onToggleExpanded: () => void;
  onToggleVisible: () => void;
  onRemove: () => void;
  onMoveSection: (direction: -1 | 1) => void;
  onUpdateSection: (updater: (section: ResumeSection) => ResumeSection) => void;
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, patch: Partial<ResumeEntry>) => void;
  onRemoveEntry: (entryId: string) => void;
  onAddSkill: () => void;
  onUpdateSkill: (skillId: string, patch: Partial<ResumeSkill>) => void;
  onRemoveSkill: (skillId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });
  const preset = SECTION_PRESETS[section.kind];
  const title = section.title.trim() || preset.label;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const reorderEntry = (entryId: string, direction: -1 | 1) => {
    onUpdateSection((current) => {
      if (!isEntrySection(current)) return current;
      const index = current.entries.findIndex((entry) => entry.id === entryId);
      if (index < 0) return current;
      return { ...current, entries: moveItem(current.entries, index, index + direction) };
    });
  };

  const reorderSkill = (skillId: string, direction: -1 | 1) => {
    onUpdateSection((current) => {
      if (!isSkillsSection(current)) return current;
      const index = current.skills.findIndex((skill) => skill.id === skillId);
      if (index < 0) return current;
      return { ...current, skills: moveItem(current.skills, index, index + direction) };
    });
  };

  const handleDragKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    listeners?.onKeyDown?.(event);
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      onMoveSection(event.key === "ArrowUp" ? -1 : 1);
    }
  };

  return (
    <div
      id={`editor-section-${section.id}`}
      ref={setNodeRef}
      style={style}
      className={cn(
        "section-card relative scroll-mt-4",
        isDragging && "z-20 shadow-[0_20px_35px_-18px_rgba(15,23,42,0.2)]",
        !section.visible && "bg-[#fbfcfe]",
      )}
    >
      <div className="flex items-center gap-1 py-2 pr-1.5 pl-1.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="flex size-7 shrink-0 touch-none items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
          aria-label={`Drag ${title} to reorder`}
          aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
          title="Drag to reorder (Alt + ↑/↓)"
          {...attributes}
          {...listeners}
          onKeyDown={handleDragKeyDown}
        >
          <GripVertical className="size-4" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={onToggleExpanded}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
          aria-expanded={expanded}
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-[#eff6ff] text-rust",
              !section.visible && "border-[#cbd5e1] bg-[#f1f5f9] text-[#64748b]",
            )}
          >
            <SectionIcon kind={section.kind} className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "block truncate text-[12.5px] font-semibold tracking-[-0.005em] text-ink",
                !section.visible && "text-[#475569]",
              )}
            >
              {title}
            </span>
            <span className="block text-[10.5px] text-[#64748b]">
              {section.visible ? sectionCount(section) : "Hidden from resume"}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleVisible}
          className="icon-button size-7 shrink-0"
          aria-label={section.visible ? `Hide ${title}` : `Show ${title}`}
          title={section.visible ? "Hide section" : "Show section"}
        >
          {section.visible ? (
            <Eye className="size-3.5" strokeWidth={1.8} />
          ) : (
            <EyeOff className="size-3.5" strokeWidth={1.8} />
          )}
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
          aria-label={`Remove ${title} section`}
          title="Remove section"
        >
          <Trash2 className="size-3.5" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={onToggleExpanded}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-[#64748b] hover:bg-[#f1f5f9] hover:text-ink-soft"
          aria-label={expanded ? "Collapse section" : "Expand section"}
          tabIndex={-1}
        >
          <ChevronDown
            className={cn("size-3.5 transition-transform duration-200", expanded && "rotate-180")}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {expanded && (
        <div className="border-t border-line px-3 py-3.5">
          <div className="mb-3 space-y-2.5">
            <InputField
              label="Section heading"
              placeholder={preset.label}
              value={section.title}
              onChange={(event) =>
                onUpdateSection((current) => ({ ...current, title: event.target.value }))
              }
            />
            <p className="text-[10px] leading-relaxed text-[#64748b]">
              {preset.description}. This heading appears exactly as written on the page.
            </p>
          </div>

          <WritingTips {...SECTION_WRITING_TIPS[section.kind]} className="mb-3" />

          {section.kind === "custom" && (
            <RichTextEditor
              label="Content"
              hint="Format with the toolbar"
              placeholder="A short intro, a list of interests, or anything else worth sharing."
              value={section.content}
              onChange={(value) =>
                onUpdateSection((current) =>
                  current.kind === "custom" ? { ...current, content: value } : current,
                )
              }
              rows={4}
              asList
            />
          )}

          {isSkillsSection(section) && (
            <SkillsEditor
              section={section}
              onAddSkill={onAddSkill}
              onUpdateSkill={onUpdateSkill}
              onRemoveSkill={onRemoveSkill}
              onReorderSkill={reorderSkill}
              onUpdateSection={onUpdateSection}
            />
          )}

          {isEntrySection(section) && (
            <EntriesEditor
              section={section}
              onAddEntry={onAddEntry}
              onUpdateEntry={onUpdateEntry}
              onRemoveEntry={onRemoveEntry}
              onReorderEntry={reorderEntry}
            />
          )}
        </div>
      )}
    </div>
  );
}
