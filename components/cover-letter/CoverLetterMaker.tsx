"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  AlertTriangle,
  Check,
  Copy as CopyIcon,
  Download,
  Eye,
  FileText,
  Files,
  Loader2,
  PenLine,
  Save,
  Sparkles,
} from "lucide-react";
import { Brand } from "@/components/site/Brand";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import {
  CoverLetterDesignPanel,
} from "@/components/cover-letter/DesignPanel";
import { CoverLetterLibraryDialog } from "@/components/cover-letter/CoverLetterLibraryDialog";
import { CvImportDialog } from "@/components/cover-letter/CvImportDialog";
import { LetterForm } from "@/components/cover-letter/LetterForm";
import {
  LetterPreview,
  LetterPreviewMeta,
} from "@/components/cover-letter/LetterPreview";
import type { WritingTool } from "@/components/cover-letter/WritingAssist";
import {
  COVER_LETTER_TEMPLATE_MAP,
  COVER_LETTER_TEMPLATES,
  DEFAULT_LETTER_DESIGN,
  createBlankCoverLetter,
  createCoverLetterRecord,
  createSampleCoverLetter,
  coverLetterRecordName,
  emptyLetterData,
  importCoverLetterFromResume,
  loadCoverLetterLibrary,
  saveCoverLetterLibrary,
  validateLetterStep,
  type CoverLetterBackground,
  type CoverLetterData,
  type CoverLetterDesign,
  type CoverLetterDraft,
  type CoverLetterJob,
  type CoverLetterPersonal,
  type CoverLetterRecipient,
  type CoverLetterTemplateId,
  type LetterParagraphKey,
  type LetterTone,
} from "@/lib/cover-letter";
import {
  changeTone,
  expandWriting,
  fixGrammar,
  generateCoverLetterDraft,
  improveWriting,
  letterToPlainText,
  makeMoreProfessional,
  rewriteParagraph,
  shortenWriting,
} from "@/lib/cover-letter-writing";
import { downloadCoverLetterDocx } from "@/lib/export-cover-letter-docx";
import { printResume } from "@/lib/print";
import type { ResumeRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

type SaveState = "idle" | "saving" | "saved" | "error";
type PanelTab = "write" | "design";

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

function uniqueRecordName(records: Array<{ name: string }>, base: string): string {
  const clean = base.trim() || "Untitled cover letter";
  if (!records.some((record) => record.name.toLowerCase() === clean.toLowerCase())) return clean;
  let index = 2;
  while (
    records.some((record) => record.name.toLowerCase() === `${clean} ${index}`.toLowerCase())
  ) {
    index += 1;
  }
  return `${clean} ${index}`;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

function printCoverLetter(fontFamily: CoverLetterDesign["fontFamily"]): void {
  void printResume(fontFamily, "a4");
}

export function CoverLetterMaker() {
  const [library, setLibrary] = useState<ReturnType<typeof loadCoverLetterLibrary> | null>(null);
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [step, setStep] = useState(0);
  const [panel, setPanel] = useState<PanelTab>("write");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | null>(null);
  const libraryRef = useRef(library);

  libraryRef.current = library;

  const activeRecord = library?.letters.find((record) => record.id === library.activeId) ?? null;
  const letter = activeRecord?.letter ?? emptyLetterData();

  const notify = useCallback((message: string, tone: "success" | "error" = "success") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const loaded = loadCoverLetterLibrary();
    const requested = new URLSearchParams(window.location.search).get("template");
    const template = COVER_LETTER_TEMPLATES.some((item) => item.id === requested)
      ? (requested as CoverLetterTemplateId)
      : null;
    const now = new Date().toISOString();
    let changed = false;
    const letters = loaded.letters.map((record) => {
      if (record.id !== loaded.activeId || !template) return record;
      if (record.letter.design.template === template) return record;
      changed = true;
      return {
        ...record,
        updatedAt: now,
        letter: {
          ...record.letter,
          design: { ...record.letter.design, template },
        },
      };
    });
    setLibrary(changed ? { ...loaded, letters } : loaded);
    setSaveState("saved");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !library) return;
    setSaveState("saving");
    const timeout = window.setTimeout(() => {
      const saved = saveCoverLetterLibrary(library);
      setSaveState(saved ? "saved" : "error");
      if (!saved) notify("Could not save. Check that this browser allows local storage.", "error");
    }, 550);
    return () => window.clearTimeout(timeout);
    // notify is stable; library is the only persistence input that matters here.
  }, [library, ready, notify]);

  useEffect(() => {
    if (!ready) return;
    const flush = () => {
      if (libraryRef.current) saveCoverLetterLibrary(libraryRef.current);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        flush();
        setSaveState("saved");
        notify("Cover letter saved");
      }
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ready, notify]);

  const updateLetter = useCallback((updater: (current: CoverLetterData) => CoverLetterData) => {
    setLibrary((current) => {
      if (!current) return current;
      const active = current.letters.find((record) => record.id === current.activeId);
      if (!active) return current;
      const nextLetter = updater(active.letter);
      if (nextLetter === active.letter) return current;
      const now = new Date().toISOString();
      const name = active.autoName ? coverLetterRecordName(nextLetter) : active.name;
      return {
        ...current,
        letters: current.letters.map((record) =>
          record.id === active.id
            ? { ...record, letter: nextLetter, name, updatedAt: now }
            : record,
        ),
      };
    });
  }, []);

  const onPersonalChange = (field: keyof CoverLetterPersonal, value: string) => {
    updateLetter((current) => ({
      ...current,
      personal: { ...current.personal, [field]: value },
    }));
  };

  const onRecipientChange = (field: keyof CoverLetterRecipient, value: string) => {
    updateLetter((current) => ({
      ...current,
      recipient: { ...current.recipient, [field]: value },
    }));
  };

  const onJobChange = (field: keyof CoverLetterJob, value: string) => {
    updateLetter((current) => ({
      ...current,
      job: { ...current.job, [field]: value },
    }));
  };

  const onBackgroundChange = (field: keyof CoverLetterBackground, value: string) => {
    updateLetter((current) => ({
      ...current,
      background: { ...current.background, [field]: value },
    }));
  };

  const onDateChange = (value: string) => {
    updateLetter((current) => ({
      ...current,
      date: value || current.date,
    }));
  };

  const onDesignChange = (patch: Partial<CoverLetterDesign>) => {
    updateLetter((current) => ({
      ...current,
      design: { ...current.design, ...patch },
    }));
  };

  const onTemplateChange = (template: CoverLetterTemplateId) => {
    onDesignChange({ template });
  };

  const onDesignReset = () => {
    updateLetter((current) => ({
      ...current,
      design: { ...DEFAULT_LETTER_DESIGN, template: current.design.template },
    }));
    notify("Styling reset to defaults");
  };

  const effectiveDraft = useMemo(() => generateCoverLetterDraft(letter), [letter]);
  const currentDraft = letter.draftEdited ? letter.draft : effectiveDraft;

  const previewDraft = useMemo(() => {
    if (letter.draftEdited) return letter.draft;
    if (!letter.personal.fullName.trim() && !letter.job.jobTitle.trim() && !letter.recipient.company.trim()) {
      return emptyLetterData().draft;
    }
    return effectiveDraft;
  }, [letter, effectiveDraft]);

  const hasPreviewContent = Boolean(
    previewDraft.greeting.trim() ||
      previewDraft.opening.trim() ||
      previewDraft.qualifications.trim() ||
      previewDraft.value.trim() ||
      previewDraft.closing.trim(),
  );

  const canExportLetter = () => {
    if (hasPreviewContent) return true;
    notify("Add your details or write a paragraph before exporting.", "error");
    return false;
  };

  const onDraftChange = (field: keyof CoverLetterDraft, value: string) => {
    updateLetter((current) => {
      const base = current.draftEdited ? current.draft : generateCoverLetterDraft(current);
      return {
        ...current,
        draftEdited: true,
        draft: { ...base, [field]: value },
      };
    });
  };

  const handleRegenerate = useCallback(() => {
    updateLetter((current) => {
      const generated = generateCoverLetterDraft(current);
      return { ...current, draft: generated, draftEdited: false };
    });
    notify("Draft regenerated from your details");
  }, [notify, updateLetter]);

  const handleGenerate = () => {
    for (let index = 0; index <= 3; index += 1) {
      const message = validateLetterStep(letter, index);
      if (message) {
        setStep(index);
        setPanel("write");
        setMobileView("edit");
        setError(message);
        notify(message, "error");
        return;
      }
    }
    updateLetter((current) => {
      const generated = generateCoverLetterDraft(current);
      return { ...current, draft: generated, draftEdited: false };
    });
    setStep(4);
    setPanel("write");
    setMobileView("edit");
    setError(null);
    notify("Cover letter generated — edit anything below");
  };

  const handleNext = () => {
    const message = validateLetterStep(letter, step);
    if (message) {
      setError(message);
      notify(message, "error");
      return;
    }
    setError(null);
    setStep((current) => Math.min(4, current + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((current) => Math.max(0, current - 1));
  };

  const handleStepSelect = (next: number) => {
    setError(null);
    setStep(Math.min(4, Math.max(0, next)));
  };

  const handleApplyWriting = (tool: WritingTool, key: LetterParagraphKey, tone: LetterTone) => {
    const value = currentDraft[key].trim();
    if (!value) {
      notify("Add a sentence to that paragraph before using a writing tool.", "error");
      return;
    }

    let next = value;
    if (tool === "improve") next = improveWriting(value);
    else if (tool === "grammar") next = fixGrammar(value);
    else if (tool === "professional") next = makeMoreProfessional(value);
    else if (tool === "shorten") next = shortenWriting(value);
    else if (tool === "expand") next = expandWriting(value, key, letter);
    else if (tool === "tone") next = changeTone(value, tone);
    else if (tool === "rewrite") next = rewriteParagraph(value);

    if (!next.trim() || next.trim() === value) {
      notify("That paragraph is already in good shape for this tool.");
      return;
    }

    updateLetter((current) => {
      const base = current.draftEdited ? current.draft : generateCoverLetterDraft(current);
      return {
        ...current,
        draftEdited: true,
        draft: { ...base, [key]: next },
      };
    });
    notify(
      tool === "grammar"
        ? "Grammar cleaned up"
        : tool === "shorten"
          ? "Paragraph shortened"
          : tool === "expand"
            ? "Paragraph expanded"
            : tool === "tone"
              ? "Tone updated"
              : "Paragraph rewritten",
    );
  };

  const handleImport = (record: ResumeRecord) => {
    const imported = importCoverLetterFromResume(record.document);
    updateLetter((current) => ({
      ...current,
      personal: {
        fullName: imported.personal.fullName || current.personal.fullName,
        email: imported.personal.email || current.personal.email,
        phone: imported.personal.phone || current.personal.phone,
        location: imported.personal.location || current.personal.location,
        linkedin: imported.personal.linkedin || current.personal.linkedin,
        portfolio: imported.personal.portfolio || current.personal.portfolio,
      },
      background: {
        education: imported.background.education || current.background.education,
        experience: imported.background.experience || current.background.experience,
        skills: imported.background.skills || current.background.skills,
        projects: imported.background.projects || current.background.projects,
        achievements: imported.background.achievements || current.background.achievements,
        motivation: current.background.motivation,
      },
    }));
    setStep(0);
    setPanel("write");
    setError(null);
    notify(`Imported details from ${record.name}`);
  };

  const handleDownloadWord = async () => {
    if (!canExportLetter()) return;
    setExporting(true);
    try {
      await downloadCoverLetterDocx(letter);
      notify("Word document downloaded");
    } catch {
      notify("Could not generate the Word file", "error");
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!canExportLetter()) return;
    printCoverLetter(letter.design.fontFamily);
    notify("Choose “Save as PDF” in the print dialog");
  };

  const handleCopy = async () => {
    if (!canExportLetter()) return;
    const plain = letterToPlainText(letter, previewDraft);
    const copied = await copyText(plain);
    notify(copied ? "Letter copied to clipboard" : "Could not access the clipboard", copied ? "success" : "error");
  };

  const handleManualSave = () => {
    if (!library) return;
    const saved = saveCoverLetterLibrary(library);
    setSaveState(saved ? "saved" : "error");
    notify(saved ? "Cover letter saved" : "Could not save this letter", saved ? "success" : "error");
  };

  const createNewRecord = () => {
    const record = createBlankCoverLetter();
    setLibrary((current) =>
      current
        ? { ...current, activeId: record.id, letters: [record, ...current.letters] }
        : { version: 1, activeId: record.id, letters: [record] },
    );
    setStep(0);
    setPanel("write");
    setError(null);
    setMobileView("edit");
    setLibraryOpen(false);
    notify("Started a blank cover letter");
  };

  const addSampleRecord = () => {
    const sample = createSampleCoverLetter();
    const record = createCoverLetterRecord(sample.letter, sample.name, { autoName: false });
    setLibrary((current) =>
      current
        ? { ...current, activeId: record.id, letters: [record, ...current.letters] }
        : { version: 1, activeId: record.id, letters: [record] },
    );
    setStep(4);
    setPanel("write");
    setMobileView("edit");
    setLibraryOpen(false);
    notify("Added a sample cover letter");
  };

  const switchRecord = (id: string) => {
    setLibrary((current) => (current ? { ...current, activeId: id } : current));
    setStep(0);
    setPanel("write");
    setError(null);
    setMobileView("edit");
  };

  const renameRecord = (id: string, name: string) => {
    setLibrary((current) => {
      if (!current) return current;
      return {
        ...current,
        letters: current.letters.map((record) =>
          record.id === id ? { ...record, name, autoName: false } : record,
        ),
      };
    });
  };

  const duplicateRecord = (id: string) => {
    setLibrary((current) => {
      if (!current) return current;
      const source = current.letters.find((record) => record.id === id);
      if (!source) return current;
      const record = createCoverLetterRecord(
        source.letter,
        uniqueRecordName(current.letters, `${source.name} copy`),
        { autoName: false },
      );
      return { ...current, activeId: record.id, letters: [record, ...current.letters] };
    });
    setStep(0);
    setPanel("write");
    notify("Cover letter duplicated");
  };

  const requestDelete = (id: string) => {
    if (!library || library.letters.length <= 1) return;
    const record = library.letters.find((item) => item.id === id);
    if (!record) return;
    setLibraryOpen(false);
    setConfirm({
      title: `Delete “${record.name}”?`,
      description:
        "This removes the letter from this browser. It cannot be undone, so duplicate it first if you may need it again.",
      confirmLabel: "Delete cover letter",
      onConfirm: () => {
        setLibrary((latest) => {
          if (!latest) return latest;
          const next = latest.letters.filter((item) => item.id !== id);
          if (!next.length) return latest;
          const alreadyActive = next.some((item) => item.id === latest.activeId);
          return {
            ...latest,
            letters: next,
            activeId: alreadyActive ? latest.activeId : next[0].id,
          };
        });
        setConfirm(null);
        setStep(0);
        setError(null);
        notify("Cover letter deleted");
      },
    });
  };

  const template = COVER_LETTER_TEMPLATE_MAP[letter.design.template];
  const stepLabel = ["Your details", "Recipient", "The role", "Background", "Letter"][step];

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
            Opening your cover letters…
          </p>
        </main>
      </div>
    );
  }

  return (
    <>
      <div
        className="cl-app flex h-dvh flex-col overflow-hidden bg-canvas"
        style={
          {
            "--cl-ui-scale": 1,
          } as CSSProperties
        }
      >
        <header className="no-print flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-3 lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Brand className="shrink-0" showTagline={false} />
            <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
            <div className="min-w-0">
              <p className="hidden text-[9px] font-semibold tracking-[0.16em] text-muted uppercase sm:block">
                Cover letter maker
              </p>
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="max-w-[170px] truncate text-[12.5px] font-semibold text-ink sm:max-w-[260px]">
                  {activeRecord.name}
                </h1>
                <span
                  className={cn(
                    "hidden items-center gap-1 rounded-full px-1.5 py-0.5 text-[8.5px] font-semibold tracking-[0.04em] uppercase sm:inline-flex",
                    saveState === "saving"
                      ? "bg-[#fffbeb] text-[#b45309]"
                      : saveState === "error"
                        ? "bg-[#fef2f2] text-[#b91c1c]"
                        : "bg-[#f0fdf4] text-[#15803d]",
                  )}
                  role="status"
                  aria-live="polite"
                >
                  {saveState === "saving" ? (
                    <Loader2 className="size-2.5 animate-spin" strokeWidth={2.2} />
                  ) : saveState === "error" ? (
                    <AlertTriangle className="size-2.5" strokeWidth={2.4} />
                  ) : (
                    <Check className="size-2.5" strokeWidth={2.8} />
                  )}
                  {saveState === "saving"
                    ? "Saving"
                    : saveState === "error"
                      ? "Not saved"
                      : "Saved"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLibraryOpen(true)}
              className="gap-1.5 text-[11px]"
              title="My cover letters"
            >
              <Files className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden md:inline">My letters</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleManualSave}
              className="gap-1.5 text-[11px]"
              title="Save now (Ctrl+S)"
            >
              <Save className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden xl:inline">Save</span>
            </Button>
            <span className="mx-0.5 hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleCopy()}
              className="gap-1.5 text-[11px]"
              title="Copy letter text"
            >
              <CopyIcon className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden xl:inline">Copy</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleDownloadWord()}
              disabled={exporting}
              className="gap-1.5 text-[11px]"
              title="Download Word document"
            >
              {exporting ? (
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
              ) : (
                <FileText className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              )}
              <span className="hidden xl:inline">Word</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleDownloadPdf}
              className="gap-1.5 text-[11px]"
              title="Download PDF"
            >
              <Download className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              PDF
            </Button>
          </div>
        </header>

        <main className="flex min-h-0 flex-1">
          <aside
            className={cn(
              "cl-builder no-print h-full w-full shrink-0 flex-col border-r border-line bg-shell lg:flex lg:w-[440px] xl:w-[470px]",
              mobileView === "edit" ? "flex" : "hidden",
            )}
            aria-label="Cover letter builder"
          >
            <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line bg-white px-3">
              <div
                className="grid w-full max-w-[240px] grid-cols-2 gap-1 rounded-[10px] border border-line/80 bg-[#f1f5f9] p-1"
                role="tablist"
                aria-label="Cover letter workspace"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={panel === "write"}
                  onClick={() => setPanel("write")}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1.5 rounded-md text-[11px] font-medium transition-colors",
                    panel === "write"
                      ? "border border-line/70 bg-white text-ink shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
                      : "text-[#475569] hover:text-ink",
                  )}
                >
                  <PenLine className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                  Write
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={panel === "design"}
                  onClick={() => setPanel("design")}
                  className={cn(
                    "flex h-7 items-center justify-center gap-1.5 rounded-md text-[11px] font-medium transition-colors",
                    panel === "design"
                      ? "border border-line/70 bg-white text-ink shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
                      : "text-[#475569] hover:text-ink",
                  )}
                >
                  <Sparkles className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                  Design
                </button>
              </div>
              <span className="hidden rounded-full border border-line bg-white px-2 py-1 text-[9px] font-medium text-muted sm:inline">
                {template.name}
              </span>
            </div>

            <div className="min-h-0 flex-1">
              {panel === "write" ? (
                <LetterForm
                  letter={letter}
                  draft={currentDraft}
                  step={step}
                  error={error}
                  onStepSelect={handleStepSelect}
                  onPersonalChange={onPersonalChange}
                  onRecipientChange={onRecipientChange}
                  onJobChange={onJobChange}
                  onBackgroundChange={onBackgroundChange}
                  onDateChange={onDateChange}
                  onDraftChange={onDraftChange}
                  onBack={handleBack}
                  onNext={handleNext}
                  onGenerate={handleGenerate}
                  onRegenerate={handleRegenerate}
                  onImportCv={() => setImportOpen(true)}
                  onApplyWriting={handleApplyWriting}
                  onDownloadPdf={handleDownloadPdf}
                />
              ) : (
                <div className="h-full overflow-y-auto bg-white">
                  <CoverLetterDesignPanel
                    letter={letter}
                    draft={previewDraft}
                    onChange={onDesignChange}
                    onTemplateChange={onTemplateChange}
                    onReset={onDesignReset}
                  />
                </div>
              )}
            </div>
          </aside>

          <section
            className={cn(
              "preview-pane h-full min-w-0 flex-1 flex-col lg:flex",
              mobileView === "edit" ? "hidden" : "flex",
            )}
            aria-label="Live cover letter preview"
          >
            <div className="no-print flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line bg-white px-3 lg:h-12 lg:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-40" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
                </span>
                <span className="hidden text-[11px] font-medium text-ink-soft sm:inline">
                  Live preview
                </span>
                <span className="hidden h-3.5 w-px bg-line-strong sm:block" aria-hidden="true" />
                <span className="truncate text-[10.5px] text-muted">
                  {stepLabel} · {template.name}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <LetterPreviewMeta letter={letter} pageCount={pageCount} />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setMobileView("edit")}
                  className="gap-1.5 text-[10.5px] lg:hidden"
                >
                  <PenLine className="size-3" strokeWidth={2} aria-hidden="true" />
                  Edit
                </Button>
              </div>
            </div>

            <div className="preview-scroll workspace-grid min-h-0 flex-1 overflow-auto">
              <div className="preview-pad mx-auto w-full max-w-[900px] px-3 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-8 lg:pt-8 lg:pb-10">
                <LetterPreview
                  letter={letter}
                  draft={previewDraft}
                  onPageCount={setPageCount}
                />
                <div className="no-print mx-auto mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.5px] text-[#64748b]">
                  <span>A4 · 210 × 297 mm</span>
                  <span aria-hidden="true">·</span>
                  <span>{pageCount === 1 ? "One page" : `${pageCount} pages`}</span>
                  <span aria-hidden="true">·</span>
                  <span>PDF and Word match this layout</span>
                </div>
              </div>
            </div>
          </section>
        </main>

        <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center lg:hidden">
          <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/10 bg-[#0f172a]/95 p-1 shadow-[0_16px_45px_-15px_rgba(15,23,42,0.55)] backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setMobileView("edit")}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium transition-colors",
                mobileView === "edit" ? "bg-white text-ink" : "text-white/65 hover:text-white",
              )}
              aria-pressed={mobileView === "edit"}
            >
              <PenLine className="size-3.5" strokeWidth={1.9} />
              Write
            </button>
            <button
              type="button"
              onClick={() => setMobileView("preview")}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium transition-colors",
                mobileView === "preview" ? "bg-white text-ink" : "text-white/65 hover:text-white",
              )}
              aria-pressed={mobileView === "preview"}
            >
              <Eye className="size-3.5" strokeWidth={1.9} />
              Preview
            </button>
          </div>
        </div>

        <CoverLetterLibraryDialog
          open={libraryOpen}
          onClose={() => setLibraryOpen(false)}
          letters={library.letters}
          activeId={library.activeId}
          onSelect={switchRecord}
          onCreate={createNewRecord}
          onUseSample={addSampleRecord}
          onDuplicate={duplicateRecord}
          onRename={renameRecord}
          onDelete={requestDelete}
        />

        <CvImportDialog
          open={importOpen}
          onClose={() => setImportOpen(false)}
          onImport={handleImport}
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
                This action can&apos;t be undone. Duplicate the letter first if you might need it
                for another application.
              </p>
            </div>
          </div>
        </Modal>

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </>
  );
}
