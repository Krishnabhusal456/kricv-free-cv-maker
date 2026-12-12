"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Eye, Loader2, PenLine } from "lucide-react";
import { arrayMove } from "@dnd-kit/sortable";
import { TopBar } from "@/components/editor/TopBar";
import { EditorPanel } from "@/components/editor/EditorPanel";
import { PreviewPane } from "@/components/editor/PreviewPane";
import { ShareModal } from "@/components/editor/ShareModal";
import { LibraryDialog } from "@/components/editor/LibraryDialog";
import { HistoryDialog } from "@/components/editor/HistoryDialog";
import type {
  EditorActions,
  EditorTab,
  MobileView,
  SaveState,
} from "@/components/editor/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { DEFAULT_DESIGN, TEMPLATE_MAP } from "@/lib/constants";
import { createBlankDocument, DEFAULT_DOCUMENT } from "@/lib/defaults";
import { DEFAULT_FORMAT, loadFormatSettings, saveFormatSettings } from "@/lib/format";
import { readJsonFile, downloadJson } from "@/lib/export-json";
import { recordSnapshot } from "@/lib/history";
import { printResume } from "@/lib/print";
import { createRecord, loadLibrary, saveLibrary } from "@/lib/storage";
import {
  SECTION_PRESETS,
  createEntry,
  isEntrySection,
  isSectionEmpty,
  isSkillsSection,
} from "@/lib/sections";
import type {
  DesignSettings,
  PersonalInfo,
  ResumeDocument,
  ResumeEntry,
  ResumeLibrary,
  ResumeSection,
  ResumeSkill,
  SectionKind,
  TemplateId,
} from "@/lib/types";
import { cn, sanitizeSlug, uid } from "@/lib/utils";

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

function uniqueRecordName(records: Array<{ name: string }>, base: string): string {
  const clean = base.trim() || "Untitled CV";
  if (!records.some((record) => record.name.toLowerCase() === clean.toLowerCase())) return clean;
  let index = 2;
  while (
    records.some((record) => record.name.toLowerCase() === `${clean} ${index}`.toLowerCase())
  ) {
    index += 1;
  }
  return `${clean} ${index}`;
}

function uniqueSectionTitle(sections: ResumeSection[], base: string): string {
  const clean = base.trim() || "Untitled section";
  if (!sections.some((section) => section.title.trim().toLowerCase() === clean.toLowerCase())) {
    return clean;
  }
  let index = 2;
  while (
    sections.some(
      (section) => section.title.trim().toLowerCase() === `${clean} ${index}`.toLowerCase(),
    )
  ) {
    index += 1;
  }
  return `${clean} ${index}`;
}

function createSection(kind: SectionKind, id: string, title: string): ResumeSection {
  const base = { id, kind, title, visible: true };
  if (kind === "skills" || kind === "languages") {
    return {
      ...base,
      kind,
      display: "auto",
      skills: [{ id: uid("skill"), name: "", level: 3, display: "auto", description: "" }],
    };
  }
  if (kind === "custom") {
    return { ...base, kind: "custom", content: "" };
  }
  return { ...base, kind, entries: [createEntry(kind)] };
}

export function ResumeEditor() {
  const [library, setLibrary] = useState<ResumeLibrary | null>(null);
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [shareOpen, setShareOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);

  const activeRecord = library?.records.find((record) => record.id === library.activeId) ?? null;
  const document = activeRecord?.document ?? DEFAULT_DOCUMENT;

  const notify = useCallback((message: string, tone: "success" | "error" = "success") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    const loaded = loadLibrary();
    const requestedParam = new URLSearchParams(window.location.search).get("template");
    const requested =
      requestedParam && Object.prototype.hasOwnProperty.call(TEMPLATE_MAP, requestedParam)
        ? (requestedParam as TemplateId)
        : null;
    const storedFormat = loadFormatSettings();
    const now = new Date().toISOString();
    let changed = false;

    const records = loaded.records.map((record) => {
      const isActive = record.id === loaded.activeId;
      let document = storedFormat ? { ...record.document, format: storedFormat } : record.document;
      if (isActive && requested && document.template !== requested) {
        document = { ...document, template: requested };
      }
      if (document === record.document) return record;
      changed = true;
      return { ...record, document, updatedAt: now };
    });

    setLibrary(changed ? { ...loaded, records } : loaded);
    if (!storedFormat) {
      const active = loaded.records.find((record) => record.id === loaded.activeId);
      if (active) saveFormatSettings(active.document.format);
    }
    setSaveState("saved");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !library) return;
    setSaveState("saving");
    const timeout = window.setTimeout(() => {
      const saved = saveLibrary(library);
      if (saved) {
        const active = library.records.find((record) => record.id === library.activeId);
        if (active) recordSnapshot(active.id, active.document);
      }
      setSaveState(saved ? "saved" : "error");
    }, 550);
    return () => window.clearTimeout(timeout);
  }, [library, ready]);

  // One browser-wide format key mirrors the active document. This is what
  // makes the Format settings survive a reload or a CV switch.
  useEffect(() => {
    if (!ready) return;
    saveFormatSettings(document.format);
  }, [document.format, ready]);

  useEffect(() => {
    if (!ready || !library) return;
    const saveOnExit = () => saveLibrary(library);
    window.addEventListener("pagehide", saveOnExit);
    return () => window.removeEventListener("pagehide", saveOnExit);
  }, [library, ready]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const updateDocument = useCallback((updater: (current: ResumeDocument) => ResumeDocument) => {
    setLibrary((current) => {
      if (!current) return current;
      const now = new Date().toISOString();
      return {
        ...current,
        records: current.records.map((record) =>
          record.id === current.activeId
            ? { ...record, document: updater(record.document), updatedAt: now }
            : record,
        ),
      };
    });
  }, []);

  const manualSave = useCallback(() => {
    if (!library) return;
    const saved = saveLibrary(library);
    setSaveState(saved ? "saved" : "error");
    notify(
      saved ? "Saved to this browser" : "Could not save to this browser's storage",
      saved ? "success" : "error",
    );
  }, [library, notify]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        manualSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [manualSave]);

  const updatePersonal = (field: keyof PersonalInfo, value: string) => {
    updateDocument((current) => ({
      ...current,
      personal: { ...current.personal, [field]: value },
    }));
  };

  const updateDesign = (patch: Partial<DesignSettings>) => {
    updateDocument((current) => ({ ...current, design: { ...current.design, ...patch } }));
  };

  const setTemplate = (template: TemplateId) => {
    updateDocument((current) => ({ ...current, template }));
  };

  const updateSection = (sectionId: string, updater: (section: ResumeSection) => ResumeSection) => {
    updateDocument((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === sectionId ? updater(section) : section,
      ),
    }));
  };

  const addSection = (kind: SectionKind, defaultTitle?: string): string => {
    const id = uid("section");
    setLibrary((current) => {
      if (!current) return current;
      const active = current.records.find((record) => record.id === current.activeId);
      if (!active) return current;
      const title = uniqueSectionTitle(
        active.document.sections,
        defaultTitle || SECTION_PRESETS[kind].label,
      );
      const section = createSection(kind, id, title);
      const now = new Date().toISOString();
      return {
        ...current,
        records: current.records.map((record) =>
          record.id === current.activeId
            ? {
                ...record,
                document: {
                  ...record.document,
                  sections: [...record.document.sections, section],
                },
                updatedAt: now,
              }
            : record,
        ),
      };
    });
    return id;
  };

  const toggleSection = (sectionId: string) => {
    updateSection(sectionId, (section) => ({ ...section, visible: !section.visible }));
  };

  const removeSectionNow = (sectionId: string) => {
    updateDocument((current) => ({
      ...current,
      sections: current.sections.filter((section) => section.id !== sectionId),
    }));
  };

  const requestRemoveSection = (sectionId: string) => {
    const section = document.sections.find((item) => item.id === sectionId);
    if (!section) return;

    if (isSectionEmpty(section) && !section.title.trim()) {
      removeSectionNow(sectionId);
      notify("Section removed");
      return;
    }

    setConfirm({
      title: `Remove “${section.title || "this section"}”?`,
      description:
        "This section and everything inside it will be deleted from this resume. Your other sections will stay untouched.",
      confirmLabel: "Remove section",
      onConfirm: () => {
        removeSectionNow(sectionId);
        setConfirm(null);
        notify("Section removed");
      },
    });
  };

  const addEntry = (sectionId: string) => {
    updateSection(sectionId, (section) => {
      if (!isEntrySection(section)) return section;
      return { ...section, entries: [...section.entries, createEntry(section.kind)] };
    });
  };

  const updateEntry = (sectionId: string, entryId: string, patch: Partial<ResumeEntry>) => {
    updateSection(sectionId, (section) => {
      if (!isEntrySection(section)) return section;
      return {
        ...section,
        entries: section.entries.map((entry) =>
          entry.id === entryId ? { ...entry, ...patch } : entry,
        ),
      };
    });
  };

  const removeEntry = (sectionId: string, entryId: string) => {
    updateSection(sectionId, (section) => {
      if (!isEntrySection(section)) return section;
      return { ...section, entries: section.entries.filter((entry) => entry.id !== entryId) };
    });
  };

  const addSkill = (sectionId: string) => {
    updateSection(sectionId, (section) => {
      if (!isSkillsSection(section)) return section;
      return {
        ...section,
        skills: [
          ...section.skills,
          { id: uid("skill"), name: "", level: 3, display: "auto", description: "" },
        ],
      };
    });
  };

  const updateSkill = (sectionId: string, skillId: string, patch: Partial<ResumeSkill>) => {
    updateSection(sectionId, (section) => {
      if (!isSkillsSection(section)) return section;
      return {
        ...section,
        skills: section.skills.map((skill) =>
          skill.id === skillId ? { ...skill, ...patch } : skill,
        ),
      };
    });
  };

  const removeSkill = (sectionId: string, skillId: string) => {
    updateSection(sectionId, (section) => {
      if (!isSkillsSection(section)) return section;
      return { ...section, skills: section.skills.filter((skill) => skill.id !== skillId) };
    });
  };

  const reorderSections = (activeId: string, overId: string) => {
    updateDocument((current) => {
      const oldIndex = current.sections.findIndex((section) => section.id === activeId);
      const newIndex = current.sections.findIndex((section) => section.id === overId);
      if (oldIndex < 0 || newIndex < 0) return current;
      return { ...current, sections: arrayMove(current.sections, oldIndex, newIndex) };
    });
  };

  const resetDesign = () => {
    updateDesign({ ...DEFAULT_DESIGN });
    notify("Design settings reset");
  };

  const updateFormat = (patch: Partial<ResumeDocument["format"]>) => {
    const next = { ...document.format, ...patch };
    saveFormatSettings(next);
    updateDocument((current) => ({ ...current, format: { ...current.format, ...patch } }));
  };

  const resetFormat = () => {
    saveFormatSettings(DEFAULT_FORMAT);
    updateDocument((current) => ({ ...current, format: { ...DEFAULT_FORMAT } }));
    notify("Format settings reset");
  };

  const addKeywords = (keywords: string[]) => {
    const cleaned = Array.from(
      new Set(keywords.map((keyword) => keyword.trim()).filter(Boolean)),
    );
    if (!cleaned.length) return;

    const existingNames = new Set(
      document.sections
        .filter((section) => section.kind === "skills")
        .flatMap((section) =>
          section.kind === "skills"
            ? section.skills.map((skill) => skill.name.trim().toLowerCase())
            : [],
        ),
    );
    const newCount = cleaned.filter((keyword) => !existingNames.has(keyword.toLowerCase())).length;
    if (newCount === 0) {
      notify("Those keywords are already in your skills");
      return;
    }

    const makeSkill = (name: string): ResumeSkill => ({
      id: uid("skill"),
      name,
      level: 3,
      display: "auto",
      description: "",
    });

    setLibrary((current) => {
      if (!current) return current;
      const active = current.records.find((record) => record.id === current.activeId);
      if (!active) return current;

      const sections = [...active.document.sections];
      const skillsIndex = sections.findIndex((section) => section.kind === "skills");

      if (skillsIndex >= 0) {
        const section = sections[skillsIndex];
        if (section.kind !== "skills") return current;
        const known = new Set(section.skills.map((skill) => skill.name.trim().toLowerCase()));
        const additions = cleaned
          .filter((keyword) => !known.has(keyword.toLowerCase()))
          .map(makeSkill);
        if (!additions.length) return current;
        sections[skillsIndex] = { ...section, skills: [...section.skills, ...additions] };
      } else {
        const section = createSection(
          "skills",
          uid("section"),
          uniqueSectionTitle(active.document.sections, "Skills"),
        );
        if (section.kind !== "skills") return current;
        section.skills = cleaned.map(makeSkill);
        sections.push(section);
      }

      return {
        ...current,
        records: current.records.map((record) =>
          record.id === current.activeId
            ? {
                ...record,
                document: { ...record.document, sections },
                updatedAt: new Date().toISOString(),
              }
            : record,
        ),
      };
    });

    notify(
      newCount === 1
        ? `Added “${cleaned.find((keyword) => !existingNames.has(keyword.toLowerCase()))}” to skills`
        : `Added ${newCount} keywords to skills`,
    );
  };

  const restoreHistory = (snapshot: ResumeDocument) => {
    updateDocument(() => snapshot);
    setActiveTab("content");
    setMobileView("edit");
  };

  const switchRecord = (id: string) => {
    setLibrary((current) => (current ? { ...current, activeId: id } : current));
    setActiveTab("content");
    setMobileView("edit");
  };

  const createNewRecord = () => {
    setLibrary((current) => {
      if (!current) return current;
      const record = createRecord(
        { ...createBlankDocument(), format: { ...document.format } },
        uniqueRecordName(current.records, "Untitled CV"),
      );
      return { activeId: record.id, records: [record, ...current.records] };
    });
    setLibraryOpen(false);
    setActiveTab("content");
    setMobileView("edit");
    notify("New blank CV created");
  };

  const addSampleRecord = () => {
    setLibrary((current) => {
      if (!current) return current;
      const record = createRecord(
        { ...DEFAULT_DOCUMENT, format: { ...document.format } },
        uniqueRecordName(current.records, "Sample CV"),
      );
      return { activeId: record.id, records: [record, ...current.records] };
    });
    setLibraryOpen(false);
    setActiveTab("content");
    setMobileView("edit");
    notify("Sample CV added");
  };

  const duplicateRecord = (id: string) => {
    setLibrary((current) => {
      if (!current) return current;
      const index = current.records.findIndex((record) => record.id === id);
      if (index < 0) return current;
      const source = current.records[index];
      const copy = createRecord(
        { ...source.document, format: { ...document.format } },
        uniqueRecordName(current.records, `${source.name} copy`),
      );
      const records = current.records.slice();
      records.splice(index + 1, 0, copy);
      return { activeId: copy.id, records };
    });
    setLibraryOpen(false);
    setActiveTab("content");
    setMobileView("edit");
    notify("CV duplicated");
  };

  const renameRecord = (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setLibrary((current) => {
      if (!current) return current;
      const now = new Date().toISOString();
      return {
        ...current,
        records: current.records.map((record) =>
          record.id === id ? { ...record, name: clean, updatedAt: now } : record,
        ),
      };
    });
  };

  const deleteRecord = (id: string) => {
    if (!library) return;
    if (library.records.length <= 1) {
      notify("Keep at least one CV in your library", "error");
      return;
    }
    const target = library.records.find((record) => record.id === id);
    if (!target) return;
    setLibraryOpen(false);
    setConfirm({
      title: `Delete “${target.name}”?`,
      description:
        "This CV and its design settings will be removed from this browser. Your other CVs will stay untouched.",
      confirmLabel: "Delete CV",
      onConfirm: () => {
        setLibrary((current) => {
          if (!current) return current;
          const records = current.records.filter((record) => record.id !== id);
          if (!records.length) return current;
          return {
            activeId: current.activeId === id ? records[0].id : current.activeId,
            records,
          };
        });
        setConfirm(null);
        setActiveTab("content");
        setMobileView("edit");
        notify("CV deleted");
      },
    });
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const imported = await readJsonFile(file);
    if (!imported) {
      notify("That file doesn't look like a KriCV JSON backup", "error");
      return;
    }

    setLibrary((current) => {
      if (!current) return current;
      const record = createRecord(
        { ...imported, format: { ...document.format } },
        uniqueRecordName(current.records, "Imported CV"),
      );
      return { activeId: record.id, records: [record, ...current.records] };
    });
    setActiveTab("content");
    setMobileView("edit");
    notify("Imported as a new CV");
  };

  const handleExportJson = () => {
    downloadJson(document);
    notify("JSON backup downloaded");
  };

  const handleExportPdf = () => {
    void printResume(document.design.fontFamily, document.format.pageSize);
  };

  const handleExportWord = async () => {
    setExporting(true);
    try {
      const { downloadDocx } = await import("@/lib/export-docx");
      await downloadDocx(document);
      notify("Word document downloaded");
    } catch {
      notify("Could not generate the Word file", "error");
    } finally {
      setExporting(false);
    }
  };

  const updateSlug = (slug: string) => {
    updateDocument((current) => ({
      ...current,
      meta: { ...current.meta, slug: sanitizeSlug(slug) },
    }));
  };

  const actions: EditorActions = {
    onUpdatePersonal: updatePersonal,
    onUpdateDesign: updateDesign,
    onSetTemplate: setTemplate,
    onAddSection: addSection,
    onReorderSections: reorderSections,
    onUpdateSection: updateSection,
    onAddEntry: addEntry,
    onUpdateEntry: updateEntry,
    onRemoveEntry: removeEntry,
    onAddSkill: addSkill,
    onUpdateSkill: updateSkill,
    onRemoveSkill: removeSkill,
    onToggleSection: toggleSection,
    onRemoveSection: requestRemoveSection,
    onResetDesign: resetDesign,
  };

  if (!ready || !library || !activeRecord) {
    return (
      <div className="flex h-dvh items-center justify-center bg-canvas">
        <main className="flex flex-col items-center gap-3">
          <span className="relative flex size-9 items-center justify-center rounded-[10px] bg-ink shadow-[0_2px_6px_rgba(15,23,42,0.22)]">
            <span className="font-display text-[19px] leading-none font-bold text-white">K</span>
            <span className="absolute right-[4px] bottom-[4px] size-[5px] rounded-full bg-rust" />
          </span>
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <Loader2 className="size-3 animate-spin" strokeWidth={2} />
            Opening your CVs…
          </p>
        </main>
      </div>
    );
  }

  return (
    <>
      <div
        className="editor-app flex h-dvh flex-col overflow-hidden bg-canvas"
        style={
          {
            "--ui-text-scale": Math.min(
              1.08,
              Math.max(0.94, document.design.fontSize / DEFAULT_DESIGN.fontSize),
            ),
          } as React.CSSProperties
        }
      >
        <TopBar
          document={document}
          recordName={activeRecord.name}
          recordCount={library.records.length}
          saveState={saveState}
          exporting={exporting}
          onOpenLibrary={() => setLibraryOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
          onSave={manualSave}
          onShare={() => setShareOpen(true)}
          onExportPdf={handleExportPdf}
          onExportWord={() => void handleExportWord()}
          onExportJson={handleExportJson}
          onNewResume={createNewRecord}
          onLoadSample={addSampleRecord}
          onImport={handleImportClick}
        />

        <main className="flex min-h-0 flex-1">
          <EditorPanel
            document={document}
            recordId={activeRecord.id}
            actions={actions}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            mobileView={mobileView}
            onRemoveSection={requestRemoveSection}
            onAddKeywords={addKeywords}
            onFormatChange={updateFormat}
            onFormatReset={resetFormat}
          />
          <PreviewPane document={document} mobileView={mobileView} />
        </main>

        {!shareOpen && !confirm && !libraryOpen && (
          <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center lg:hidden">
            <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0f172a]/95 p-1 shadow-[0_16px_45px_-15px_rgba(15,23,42,0.55)] backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setMobileView("edit")}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium transition-colors",
                  mobileView === "edit"
                    ? "bg-white text-ink"
                    : "text-white/65 hover:text-white",
                )}
                aria-pressed={mobileView === "edit"}
              >
                <PenLine className="size-3.5" strokeWidth={1.9} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMobileView("preview")}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium transition-colors",
                  mobileView === "preview"
                    ? "bg-white text-ink"
                    : "text-white/65 hover:text-white",
                )}
                aria-pressed={mobileView === "preview"}
              >
                <Eye className="size-3.5" strokeWidth={1.9} />
                Preview
              </button>
            </div>
          </div>
        )}

        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          document={document}
          onSlugChange={updateSlug}
          onNotify={notify}
        />

        <HistoryDialog
          open={historyOpen}
          recordId={activeRecord.id}
          current={document}
          onClose={() => setHistoryOpen(false)}
          onRestore={restoreHistory}
          onNotify={notify}
        />

        <LibraryDialog
          open={libraryOpen}
          onClose={() => setLibraryOpen(false)}
          records={library.records}
          activeId={activeRecord.id}
          onSelect={switchRecord}
          onCreate={createNewRecord}
          onUseSample={addSampleRecord}
          onDuplicate={duplicateRecord}
          onRename={renameRecord}
          onDelete={deleteRecord}
        />

        <Modal
          open={confirm !== null}
          onClose={() => setConfirm(null)}
          title={confirm?.title ?? "Confirm"}
          description={confirm?.description}
          icon={<AlertTriangle className="size-[18px]" strokeWidth={1.8} />}
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  confirm?.onConfirm();
                }}
              >
                {confirm?.confirmLabel ?? "Confirm"}
              </Button>
            </>
          }
        >
          <div className="px-5 py-4 sm:px-6">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#b45309]" strokeWidth={1.9} />
              <p className="text-[10.5px] leading-relaxed text-[#92400e]">
                This action can&apos;t be undone. If you&apos;d like a safety net, download a JSON
                backup from the Export menu first.
              </p>
            </div>
          </div>
        </Modal>

        <Toast toast={toast} onDismiss={() => setToast(null)} />

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => void handleImportFile(event)}
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>
    </>
  );
}
