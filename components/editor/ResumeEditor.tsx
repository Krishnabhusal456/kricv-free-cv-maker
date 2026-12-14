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
import { BackupDialog } from "@/components/editor/BackupDialog";
import { ImportResumeDialog } from "@/components/editor/ImportResumeDialog";
import { AiRewriteDialog } from "@/components/editor/AiRewriteDialog";
import { EditorBanners } from "@/components/editor/EditorBanners";
import type {
  EditorActions,
  EditorTab,
  MobileView,
  SaveState,
} from "@/components/editor/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import {
  backupNudgeDue,
  loadBackupMeta,
  markBackupCompleted,
  markNudgeDismissed,
  saveBackupMeta,
  type BackupMeta,
} from "@/lib/backup";
import { DEFAULT_DESIGN, TEMPLATE_MAP } from "@/lib/constants";
import { createBlankDocument, DEFAULT_DOCUMENT } from "@/lib/defaults";
import { defaultFormatSettings, loadFormatSettings, saveFormatSettings } from "@/lib/format";
import { downloadJson, downloadLibraryJson, readBackupFile } from "@/lib/export-json";
import { writeLibraryBackupFile } from "@/lib/file-backup";
import { pruneAllHistory, recordSnapshot } from "@/lib/history";
import { plainTextToRichHtml } from "@/lib/rich-text";
import { printResume } from "@/lib/print";
import type { RewriteTarget } from "@/lib/ai-rewrite";
import {
  createRecord,
  loadLibraryWithStatus,
  readCorruptBackup,
  saveLibraryResult,
  type StorageFailureReason,
} from "@/lib/storage";
import {
  createUndoState,
  documentStructureChanged,
  recordUndo,
  redo as redoState,
  undo as undoState,
  type UndoState,
} from "@/lib/undo";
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
import { cn, downloadBlob, sanitizeSlug, uid } from "@/lib/utils";

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  canUndo?: boolean;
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

function saveFailureMessage(reason?: StorageFailureReason): string {
  if (reason === "quota") {
    return "Browser storage is full. Download a backup before editing further.";
  }
  if (reason === "unavailable") {
    return "This browser is blocking local storage.";
  }
  return "Could not save to this browser's storage.";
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
  const [importOpen, setImportOpen] = useState(false);
  const [rewriteOpen, setRewriteOpen] = useState(false);
  const [rewriteTarget, setRewriteTarget] = useState<RewriteTarget | undefined>(undefined);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<StorageFailureReason | null>(null);
  const [corruption, setCorruption] = useState<{ key: string | null } | null>(null);
  const [backupMeta, setBackupMeta] = useState<BackupMeta | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [undoCounts, setUndoCounts] = useState({ undo: 0, redo: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);
  const undoRef = useRef<UndoState<ResumeDocument>>(createUndoState());
  const previousDocumentRef = useRef<ResumeDocument>(DEFAULT_DOCUMENT);
  const skipUndoRef = useRef(true);
  const forceUndoRef = useRef(false);
  const backupMetaRef = useRef<BackupMeta | null>(null);
  const autoBackupTimer = useRef<number | null>(null);
  const autoBackupWarned = useRef(false);

  const activeRecord = library?.records.find((record) => record.id === library.activeId) ?? null;
  const document = activeRecord?.document ?? DEFAULT_DOCUMENT;

  const notify = useCallback((message: string, tone: "success" | "error" = "success") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const persistBackupMeta = useCallback((next: BackupMeta) => {
    backupMetaRef.current = next;
    saveBackupMeta(next);
    setBackupMeta(next);
  }, []);

  const syncUndoCounts = useCallback(() => {
    const { past, future } = undoRef.current;
    setUndoCounts((current) =>
      current.undo === past.length && current.redo === future.length
        ? current
        : { undo: past.length, redo: future.length },
    );
  }, []);

  const resetUndo = useCallback(() => {
    undoRef.current = createUndoState();
    skipUndoRef.current = true;
    forceUndoRef.current = false;
    syncUndoCounts();
  }, [syncUndoCounts]);

  useEffect(() => {
    const loadedResult = loadLibraryWithStatus();
    const loaded = loadedResult.library;
    const requestedParam = new URLSearchParams(window.location.search).get("template");
    const requested =
      requestedParam && Object.prototype.hasOwnProperty.call(TEMPLATE_MAP, requestedParam)
        ? (requestedParam as TemplateId)
        : null;
    const storedFormat = loadFormatSettings();
    // The format (including paper size) is one browser-wide preference. On the
    // first run there is nothing stored, so start from the locale default:
    // Letter in US-style markets and A4 everywhere else.
    const initialFormat = storedFormat ?? defaultFormatSettings();
    const now = new Date().toISOString();
    const formatKeys = Object.keys(initialFormat) as Array<keyof ResumeDocument["format"]>;
    let changed = false;

    const records = loaded.records.map((record) => {
      const isActive = record.id === loaded.activeId;
      const formatMatches = formatKeys.every(
        (key) => record.document.format[key] === initialFormat[key],
      );
      let document = formatMatches
        ? record.document
        : { ...record.document, format: initialFormat };
      if (isActive && requested && document.template !== requested) {
        document = { ...document, template: requested };
      }
      if (document === record.document) return record;
      changed = true;
      return { ...record, document, updatedAt: now };
    });

    setLibrary(changed ? { ...loaded, records } : loaded);
    if (!storedFormat) saveFormatSettings(initialFormat);

    const activeAfter = records.find((record) => record.id === loaded.activeId);
    setLastSavedAt(
      changed
        ? Date.now()
        : activeAfter
          ? Date.parse(activeAfter.updatedAt) || Date.now()
          : Date.now(),
    );
    if (loadedResult.recovered) {
      setCorruption({ key: loadedResult.corruptBackupKey });
    }

    const meta = loadBackupMeta();
    backupMetaRef.current = meta;
    setBackupMeta(meta);

    setSaveState("saved");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !library) return;
    setSaveState("saving");
    const timeout = window.setTimeout(() => {
      const result = saveLibraryResult(library);
      if (!result.ok) {
        setSaveState("error");
        setSaveError(result.reason ?? "unknown");
        return;
      }

      setSaveState("saved");
      setSaveError(null);
      setLastSavedAt(Date.now());

      const active = library.records.find((record) => record.id === library.activeId);
      if (active) recordSnapshot(active.id, active.document);

      if (backupMetaRef.current?.autoBackupEnabled) {
        if (autoBackupTimer.current) window.clearTimeout(autoBackupTimer.current);
        autoBackupTimer.current = window.setTimeout(() => {
          void (async () => {
            const written = await writeLibraryBackupFile(library);
            if (written.ok) {
              persistBackupMeta(markBackupCompleted(backupMetaRef.current ?? loadBackupMeta()));
            } else if (
              (written.reason === "permission" || written.reason === "unconfigured") &&
              !autoBackupWarned.current
            ) {
              autoBackupWarned.current = true;
              notify(
                written.reason === "permission"
                  ? "Automatic backup needs file permission. Open Backup & recovery to reconnect."
                  : "Automatic backup file is missing. Reconnect it in Backup & recovery.",
                "error",
              );
            }
          })();
        }, 1800);
      }
    }, 550);
    return () => window.clearTimeout(timeout);
  }, [library, ready, notify, persistBackupMeta]);

  // One browser-wide format key mirrors the active document. This is what
  // makes the Format settings survive a reload or a CV switch. Keep the other
  // records in step too, so switching CVs never changes the paper size.
  useEffect(() => {
    if (!ready) return;
    const format = document.format;
    saveFormatSettings(format);
    const formatKeys = Object.keys(format) as Array<keyof ResumeDocument["format"]>;
    setLibrary((current) => {
      if (!current) return current;
      const now = new Date().toISOString();
      let changed = false;
      const records = current.records.map((record) => {
        if (record.id === current.activeId) return record;
        if (
          formatKeys.every((key) => record.document.format[key] === format[key])
        ) {
          return record;
        }
        changed = true;
        return {
          ...record,
          document: { ...record.document, format: { ...format } },
          updatedAt: now,
        };
      });
      return changed ? { ...current, records } : current;
    });
  }, [document.format, ready, library?.activeId]);

  useEffect(() => {
    if (!ready || !library) return;
    const saveOnExit = () => saveLibraryResult(library);
    window.addEventListener("pagehide", saveOnExit);
    return () => window.removeEventListener("pagehide", saveOnExit);
  }, [library, ready]);

  useEffect(() => {
    const current = document;
    const previous = previousDocumentRef.current;
    previousDocumentRef.current = current;
    if (!ready || previous === current) return;

    if (skipUndoRef.current) {
      skipUndoRef.current = false;
      forceUndoRef.current = false;
      return;
    }

    const force = forceUndoRef.current || documentStructureChanged(previous, current);
    forceUndoRef.current = false;
    undoRef.current = recordUndo(undoRef.current, previous, { force });
    syncUndoCounts();
  }, [document, ready, syncUndoCounts]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (autoBackupTimer.current) window.clearTimeout(autoBackupTimer.current);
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
    const result = saveLibraryResult(library);
    if (result.ok) {
      setSaveState("saved");
      setSaveError(null);
      setLastSavedAt(Date.now());
      const active = library.records.find((record) => record.id === library.activeId);
      if (active) recordSnapshot(active.id, active.document);
    } else {
      setSaveState("error");
      setSaveError(result.reason ?? "unknown");
    }
    notify(
      result.ok ? "Saved to this browser" : saveFailureMessage(result.reason),
      result.ok ? "success" : "error",
    );
  }, [library, notify]);

  const replaceActiveDocument = useCallback((next: ResumeDocument) => {
    setLibrary((current) => {
      if (!current) return current;
      const now = new Date().toISOString();
      return {
        ...current,
        records: current.records.map((record) =>
          record.id === current.activeId
            ? { ...record, document: next, updatedAt: now }
            : record,
        ),
      };
    });
  }, []);

  const performUndo = useCallback(() => {
    const result = undoState(undoRef.current, document);
    if (!result.snapshot) return;
    undoRef.current = result.state;
    skipUndoRef.current = true;
    forceUndoRef.current = false;
    replaceActiveDocument(result.snapshot);
    syncUndoCounts();
    notify("Undid the last change");
  }, [document, notify, replaceActiveDocument, syncUndoCounts]);

  const performRedo = useCallback(() => {
    const result = redoState(undoRef.current, document);
    if (!result.snapshot) return;
    undoRef.current = result.state;
    skipUndoRef.current = true;
    forceUndoRef.current = false;
    replaceActiveDocument(result.snapshot);
    syncUndoCounts();
    notify("Redid the last change");
  }, [document, notify, replaceActiveDocument, syncUndoCounts]);

  const completeBackup = useCallback(() => {
    persistBackupMeta(markBackupCompleted(backupMetaRef.current ?? loadBackupMeta()));
  }, [persistBackupMeta]);

  const handleDownloadAll = useCallback(() => {
    if (!library) return;
    downloadLibraryJson(library);
    completeBackup();
    notify("All CVs downloaded as one JSON backup");
  }, [library, completeBackup, notify]);

  const handleFreeHistorySpace = useCallback(() => {
    if (!library) return;
    const removed = pruneAllHistory(
      library.records.map((record) => record.id),
      5,
    );
    const result = saveLibraryResult(library);
    if (result.ok) {
      setSaveState("saved");
      setSaveError(null);
      setLastSavedAt(Date.now());
      notify(
        removed
          ? `Freed ${removed} old ${removed === 1 ? "checkpoint" : "checkpoints"} and saved`
          : "Saved successfully",
      );
    } else {
      notify("Still out of space. Download all CVs, then remove a CV or profile photo.", "error");
    }
  }, [library, notify]);

  const handleDownloadCorrupt = useCallback(() => {
    if (!corruption?.key) return;
    const raw = readCorruptBackup(corruption.key);
    if (!raw) {
      notify("The raw copy is no longer in browser storage", "error");
      return;
    }
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadBlob(
      new Blob([raw], { type: "application/json" }),
      `KriCV_unreadable_backup_${stamp}.json`,
    );
    notify("Raw saved data downloaded");
  }, [corruption, notify]);

  const dismissBackupNudge = useCallback(() => {
    persistBackupMeta(markNudgeDismissed(backupMetaRef.current ?? loadBackupMeta()));
  }, [persistBackupMeta]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();

      if (key === "s") {
        event.preventDefault();
        manualSave();
        return;
      }

      if (key !== "z" && key !== "y") return;

      // Text fields keep their own native undo. Document-level undo works from
      // the preview, toolbar, or page background.
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");
      if (editing) return;

      event.preventDefault();
      if (key === "y" || event.shiftKey) {
        performRedo();
      } else {
        performUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [manualSave, performRedo, performUndo]);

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
      canUndo: true,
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
    forceUndoRef.current = true;
    updateDesign({ ...DEFAULT_DESIGN });
    notify("Design settings reset");
  };

  const updateFormat = (patch: Partial<ResumeDocument["format"]>) => {
    const next = { ...document.format, ...patch };
    saveFormatSettings(next);
    updateDocument((current) => ({ ...current, format: { ...current.format, ...patch } }));
  };

  const resetFormat = () => {
    forceUndoRef.current = true;
    const defaults = defaultFormatSettings();
    saveFormatSettings(defaults);
    updateDocument((current) => ({ ...current, format: { ...defaults } }));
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
    forceUndoRef.current = true;
    updateDocument(() => snapshot);
    setActiveTab("content");
    setMobileView("edit");
  };

  const switchRecord = (id: string) => {
    resetUndo();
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
    resetUndo();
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
    resetUndo();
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
    resetUndo();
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
      canUndo: false,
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
        resetUndo();
        setConfirm(null);
        setActiveTab("content");
        setMobileView("edit");
        notify("CV deleted");
      },
    });
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const applyImportedResume = (imported: ResumeDocument, name: string) => {
    setLibrary((current) => {
      if (!current) return current;
      const record = createRecord(imported, uniqueRecordName(current.records, name));
      return { activeId: record.id, records: [record, ...current.records] };
    });
    resetUndo();
    setActiveTab("content");
    setMobileView("edit");
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const imported = await readBackupFile(file);
    if (!imported) {
      notify("That file doesn't look like a KriCV JSON backup", "error");
      return;
    }

    if (imported.kind === "library") {
      const count = imported.library.records.length;
      setLibrary((current) => {
        if (!current) return current;
        const taken = current.records.slice();
        const ordered = [
          ...imported.library.records.filter(
            (record) => record.id === imported.library.activeId,
          ),
          ...imported.library.records.filter(
            (record) => record.id !== imported.library.activeId,
          ),
        ];
        const additions = ordered.map((source) => {
          // Format is a browser-wide preference. Keep imported CVs on the
          // current paper size instead of letting a backup change it.
          const record = createRecord(
            { ...source.document, format: { ...document.format } },
            uniqueRecordName(taken, source.name),
          );
          taken.push(record);
          return record;
        });
        return {
          activeId: additions[0]?.id ?? current.activeId,
          records: [...additions, ...current.records],
        };
      });
      resetUndo();
      setActiveTab("content");
      setMobileView("edit");
      notify(count === 1 ? "Imported 1 CV" : `Imported ${count} CVs`);
      return;
    }

    setLibrary((current) => {
      if (!current) return current;
      const record = createRecord(
        { ...imported.document, format: { ...document.format } },
        uniqueRecordName(current.records, "Imported CV"),
      );
      return { activeId: record.id, records: [record, ...current.records] };
    });
    resetUndo();
    setActiveTab("content");
    setMobileView("edit");
    notify("Imported as a new CV");
  };

  const handleExportJson = () => {
    downloadJson(document);
    completeBackup();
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

  const openRewrite = useCallback((target?: RewriteTarget) => {
    setRewriteTarget(target);
    setRewriteOpen(true);
  }, []);

  const closeRewrite = useCallback(() => setRewriteOpen(false), []);

  const applyRewrite = (target: RewriteTarget, text: string, asList: boolean) => {
    forceUndoRef.current = true;
    const html = plainTextToRichHtml(text, { asList });

    if (target.kind === "summary") {
      updatePersonal("summary", html);
      notify("Summary rewritten");
      return;
    }

    updateSection(target.sectionId, (section) => {
      if (!isEntrySection(section)) return section;
      return {
        ...section,
        entries: section.entries.map((entry) =>
          entry.id === target.entryId ? { ...entry, description: html } : entry,
        ),
      };
    });
    notify("Entry rewritten");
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
          lastSavedAt={lastSavedAt}
          undoCount={undoCounts.undo}
          redoCount={undoCounts.redo}
          exporting={exporting}
          onOpenLibrary={() => setLibraryOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
          onOpenBackup={() => setBackupOpen(true)}
          onUndo={performUndo}
          onRedo={performRedo}
          onSave={manualSave}
          onShare={() => setShareOpen(true)}
          onExportPdf={handleExportPdf}
          onExportWord={() => void handleExportWord()}
          onExportJson={handleExportJson}
          onNewResume={createNewRecord}
          onLoadSample={addSampleRecord}
          onImport={handleImportClick}
          onImportResume={() => setImportOpen(true)}
        />

        <EditorBanners
          saveError={saveError}
          corruption={corruption !== null}
          corruptBackupKey={corruption?.key ?? null}
          backupDue={backupMeta ? backupNudgeDue(backupMeta) : false}
          hasBackup={Boolean(backupMeta?.lastBackupAt)}
          onRetrySave={manualSave}
          onDownloadAll={handleDownloadAll}
          onFreeHistory={handleFreeHistorySpace}
          onDownloadCorrupt={handleDownloadCorrupt}
          onDismissCorruption={() => setCorruption(null)}
          onDownloadBackup={handleExportJson}
          onOpenBackup={() => setBackupOpen(true)}
          onDismissNudge={dismissBackupNudge}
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
            onOpenRewrite={openRewrite}
            onFormatChange={updateFormat}
            onFormatReset={resetFormat}
          />
          <PreviewPane document={document} mobileView={mobileView} />
        </main>

        {!shareOpen &&
          !confirm &&
          !libraryOpen &&
          !historyOpen &&
          !backupOpen &&
          !importOpen &&
          !rewriteOpen && (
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

        <ImportResumeDialog
          open={importOpen}
          onClose={() => setImportOpen(false)}
          baseDocument={document}
          onApply={applyImportedResume}
          onNotify={notify}
        />

        <AiRewriteDialog
          open={rewriteOpen}
          onClose={closeRewrite}
          document={document}
          initialTarget={rewriteTarget}
          onApply={applyRewrite}
        />

        {backupMeta && (
          <BackupDialog
            open={backupOpen}
            onClose={() => {
              setBackupOpen(false);
              autoBackupWarned.current = false;
            }}
            library={library}
            meta={backupMeta}
            onMetaChange={persistBackupMeta}
            onDownloadActive={handleExportJson}
            onDownloadAll={handleDownloadAll}
            onNotify={notify}
          />
        )}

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
                {confirm?.canUndo
                  ? "You can undo this with the undo button or Ctrl+Z. For a full safety net, download a JSON backup from the Export menu first."
                  : "Deleting a whole CV can't be undone. If you'd like a safety net, download a JSON backup from the Export menu first."}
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
