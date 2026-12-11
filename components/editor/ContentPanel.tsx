"use client";

import { useEffect, useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AtsCard } from "@/components/editor/AtsCard";
import { PersonalForm } from "@/components/editor/PersonalForm";
import { SectionCard } from "@/components/editor/SectionCard";
import { AddSectionMenu } from "@/components/editor/AddSectionMenu";
import type { EditorActions } from "@/components/editor/types";
import type { PersonalInfo, ResumeDocument } from "@/lib/types";
import { resumeStrength } from "@/lib/utils";

export function ContentPanel({
  document,
  recordId,
  actions,
  onRemoveSection,
  onAddKeywords,
}: {
  document: ResumeDocument;
  recordId: string;
  actions: EditorActions;
  onRemoveSection: (sectionId: string) => void;
  onAddKeywords: (keywords: string[]) => void;
}) {
  const firstSectionId = document.sections[0]?.id;
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(firstSectionId ? [firstSectionId] : []),
  );

  useEffect(() => {
    const first = document.sections[0]?.id;
    if (first) setExpanded(new Set([first]));
    // Only reset when switching to a different CV.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordId]);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 7 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const strength = resumeStrength(document);

  const toggleExpanded = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      actions.onReorderSections(String(active.id), String(over.id));
    }
  };

  const moveSection = (sectionId: string, direction: -1 | 1) => {
    const index = document.sections.findIndex((section) => section.id === sectionId);
    const target = document.sections[index + direction];
    if (index >= 0 && target) {
      actions.onReorderSections(sectionId, target.id);
    }
  };

  const handlePersonalChange = (field: keyof PersonalInfo, value: string) => {
    actions.onUpdatePersonal(field, value);
  };

  return (
    <div className="space-y-5 pb-24 md:pb-6">
      <div className="rounded-xl border border-line bg-white px-3.5 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-ink-soft">CV strength</span>
          <span className="font-mono text-[10.5px] font-semibold text-rust">{strength}%</span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]"
          role="progressbar"
          aria-label="CV strength"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={strength}
        >
          <div
            className="h-full rounded-full bg-rust transition-[width] duration-500"
            style={{ width: `${Math.max(4, strength)}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#64748b]">
          {strength >= 90
            ? "Looking sharp. Give it one final read before sharing."
            : strength >= 60
              ? "A solid foundation. A few more details will make it shine."
              : "Add a summary, role, and a few skills to strengthen your story."}
        </p>
      </div>

      <AtsCard document={document} recordId={recordId} onAddKeywords={onAddKeywords} />

      <PersonalForm personal={document.personal} onChange={handlePersonalChange} />

      <div className="flex items-end justify-between gap-3 pt-1">
        <div>
          <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Resume sections</h2>
          <p className="mt-0.5 text-[10.5px] text-muted">Drag the handles to reorder.</p>
        </div>
        <AddSectionMenu
          onAdd={(kind, defaultTitle) => {
            const id = actions.onAddSection(kind, defaultTitle);
            setExpanded((current) => new Set(current).add(id));
            return id;
          }}
        />
      </div>

      {document.sections.length > 0 ? (
        <DndContext
          id="vitae-section-sort"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={document.sections.map((section) => section.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-2.5">
              {document.sections.map((section) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  expanded={expanded.has(section.id)}
                  onToggleExpanded={() => toggleExpanded(section.id)}
                  onToggleVisible={() => actions.onToggleSection(section.id)}
                  onRemove={() => onRemoveSection(section.id)}
                  onMoveSection={(direction) => moveSection(section.id, direction)}
                  onUpdateSection={(updater) => actions.onUpdateSection(section.id, updater)}
                  onAddEntry={() => {
                    actions.onAddEntry(section.id);
                    setExpanded((current) => new Set(current).add(section.id));
                  }}
                  onUpdateEntry={(entryId, patch) =>
                    actions.onUpdateEntry(section.id, entryId, patch)
                  }
                  onRemoveEntry={(entryId) => actions.onRemoveEntry(section.id, entryId)}
                  onAddSkill={() => actions.onAddSkill(section.id)}
                  onUpdateSkill={(skillId, patch) =>
                    actions.onUpdateSkill(section.id, skillId, patch)
                  }
                  onRemoveSkill={(skillId) => actions.onRemoveSkill(section.id, skillId)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
          <p className="text-[12px] font-medium text-ink-soft">Your page is a blank canvas.</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Add a section above to start telling your story.
          </p>
        </div>
      )}
    </div>
  );
}
