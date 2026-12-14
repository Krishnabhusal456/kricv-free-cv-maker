"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  FileText,
  Loader2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InputField, TextareaField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import {
  RESUME_IMPORT_ACCEPT,
  resumeFileProblem,
  extractResumeFile,
  ResumeImportError,
} from "@/lib/import-file";
import {
  buildResumeDocument,
  isLinkedInProfileText,
  parseResumeText,
  type ParsedResume,
  type ParsedResumeEntry,
  type ParsedResumeSection,
} from "@/lib/import-resume";
import { SECTION_PRESETS } from "@/lib/sections";
import type {
  PersonalInfo,
  ResumeDocument,
  SectionKind,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type Stage = "choose" | "parsing" | "review";

const ENTRY_KIND_OPTIONS: SectionKind[] = [
  "experience",
  "education",
  "projects",
  "certifications",
  "awards",
  "volunteer",
  "publications",
  "references",
];

function sectionKindLabel(kind: SectionKind): string {
  return SECTION_PRESETS[kind].label;
}

function sectionCountLabel(section: ParsedResumeSection): string {
  if (section.entries.length) {
    return `${section.entries.length} ${section.entries.length === 1 ? "entry" : "entries"}`;
  }
  if (section.skills.length) {
    return `${section.skills.length} ${section.skills.length === 1 ? "item" : "items"}`;
  }
  if (section.content.trim()) return "Text section";
  return "No content detected";
}

function CompactInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  disabled,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cn(
        "field-input h-8 min-h-0 px-2 py-1 text-[11px] disabled:opacity-60",
        className,
      )}
    />
  );
}

export function ImportResumeDialog({
  open,
  onClose,
  baseDocument,
  onApply,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  baseDocument: ResumeDocument;
  onApply: (document: ResumeDocument, name: string) => void;
  onNotify: (message: string, tone?: "success" | "error") => void;
}) {
  const [stage, setStage] = useState<Stage>("choose");
  const [parsed, setParsed] = useState<ParsedResume | null>(null);
  const [personal, setPersonal] = useState<PersonalInfo | null>(null);
  const [summary, setSummary] = useState("");
  const [sections, setSections] = useState<ParsedResumeSection[]>([]);
  const [fileName, setFileName] = useState("");
  const [pages, setPages] = useState<number | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const parseIdRef = useRef(0);

  const reset = useCallback(() => {
    parseIdRef.current += 1;
    setStage("choose");
    setParsed(null);
    setPersonal(null);
    setSummary("");
    setSections([]);
    setFileName("");
    setPages(null);
    setTruncated(false);
    setError(null);
    setDragActive(false);
    setShowRaw(false);
  }, []);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const openPicker = () => fileInputRef.current?.click();

  const handleFile = useCallback(
    async (file: File) => {
      const problem = resumeFileProblem(file);
      if (problem) {
        setError(problem);
        setStage("choose");
        return;
      }

      const requestId = parseIdRef.current + 1;
      parseIdRef.current = requestId;
      setStage("parsing");
      setError(null);
      setFileName(file.name);

      try {
        const extracted = await extractResumeFile(file);
        if (parseIdRef.current !== requestId) return;

        const linkedin =
          extracted.kind === "pdf" && isLinkedInProfileText(extracted.text);
        const next = parseResumeText(extracted.lines, {
          source: extracted.kind,
          linkedin,
        });
        if (
          !next.personal.fullName.trim() &&
          !next.sections.length &&
          !next.summary.trim()
        ) {
          throw new ResumeImportError(
            "empty",
            "No resume content was detected in that file. Try another PDF or .docx.",
          );
        }

        setParsed(next);
        setPersonal({ ...next.personal });
        setSummary(next.summary);
        setSections(
          next.sections.map((section) => ({
            ...section,
            entries: section.entries.map((entry) => ({ ...entry })),
            skills: section.skills.map((skill) => ({ ...skill })),
          })),
        );
        setPages(extracted.pages ?? null);
        setTruncated(extracted.truncated);
        setShowRaw(false);
        setStage("review");

        if (linkedin) {
          onNotify("LinkedIn profile detected — check the company and job title order");
        }
      } catch (caught) {
        if (parseIdRef.current !== requestId) return;
        setStage("choose");
        setError(
          caught instanceof ResumeImportError
            ? caught.message
            : "Could not read that file. Try a different PDF or .docx.",
        );
      }
    },
    [onNotify],
  );

  const updatePersonal = (field: keyof PersonalInfo, value: string) => {
    setPersonal((current) => (current ? { ...current, [field]: value } : current));
  };

  const updateSection = (
    sectionId: string,
    updater: (section: ParsedResumeSection) => ParsedResumeSection,
  ) => {
    setSections((current) =>
      current.map((section) => (section.id === sectionId ? updater(section) : section)),
    );
  };

  const updateEntry = (
    sectionId: string,
    entryId: string,
    patch: Partial<ParsedResumeEntry>,
  ) => {
    updateSection(sectionId, (section) => ({
      ...section,
      entries: section.entries.map((entry) =>
        entry.id === entryId ? { ...entry, ...patch } : entry,
      ),
    }));
  };

  const swapEntry = (sectionId: string, entryId: string) => {
    updateSection(sectionId, (section) => ({
      ...section,
      entries: section.entries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              title: entry.subtitle,
              subtitle: entry.title,
            }
          : entry,
      ),
    }));
  };

  const apply = () => {
    if (!parsed || !personal) return;
    const included = sections.filter((section) => section.included);
    if (!personal.fullName.trim() && !included.length) {
      setError("Add a name or include at least one section before importing.");
      return;
    }

    const editedParsed: ParsedResume = {
      ...parsed,
      personal,
      summary,
      sections,
    };
    const document = buildResumeDocument(editedParsed, {
      base: baseDocument,
      personal,
      summary,
      includedSectionIds: included.map((section) => section.id),
    });
    const name = personal.fullName.trim()
      ? `${personal.fullName.trim()} Resume`
      : "Imported CV";
    onApply(document, name);
    onNotify("Imported as a new CV");
    onClose();
  };

  const stageTitle =
    stage === "review" ? "Review imported resume" : "Import PDF or Word";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={stageTitle}
      description={
        stage === "review"
          ? "Check how the text was mapped. Fix anything that landed in the wrong field, then add it as a new CV."
          : "Bring an existing resume into the editor. The file is read in your browser and never uploaded."
      }
      icon={<FileText className="size-[18px]" strokeWidth={1.8} />}
      className="max-w-2xl"
      footer={
        stage === "review" ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={apply}>
              <Check className="size-3.5" strokeWidth={2.2} />
              Add as new CV
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={openPicker}
              disabled={stage === "parsing"}
            >
              <Upload className="size-3.5" strokeWidth={1.9} />
              Choose file
            </Button>
          </>
        )
      }
    >
      <div className="px-5 py-5 sm:px-6">
        <input
          ref={fileInputRef}
          type="file"
          accept={RESUME_IMPORT_ACCEPT}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file);
          }}
          aria-label="Choose a resume file"
        />

        {stage === "choose" && (
          <div className="space-y-4">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragActive(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                const file = event.dataTransfer.files?.[0];
                if (file) void handleFile(file);
              }}
              className={cn(
                "rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors",
                dragActive
                  ? "border-rust bg-rust-soft"
                  : "border-line-strong bg-[#fbfcfe]",
              )}
            >
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-line bg-white text-rust shadow-sm">
                <Upload className="size-5" strokeWidth={1.8} />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-ink">
                Drop a PDF or Word file here
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                PDF and .docx · up to 20 MB. Text is extracted locally, so the file never leaves
                this browser.
              </p>
              <Button variant="primary" size="sm" className="mt-3" onClick={openPicker}>
                Choose file
              </Button>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5"
              >
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0 text-[#b91c1c]"
                  strokeWidth={1.9}
                />
                <p className="text-[10.5px] leading-relaxed text-[#991b1b]">{error}</p>
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-[11px] font-semibold text-ink">Good fits</p>
                <ul className="mt-1.5 space-y-1 text-[10px] leading-relaxed text-muted">
                  <li>• Text-based PDFs exported from Word, Google Docs, or LinkedIn</li>
                  <li>• .docx resumes with headings, dates, and bullet lists</li>
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-[11px] font-semibold text-ink">Not supported</p>
                <ul className="mt-1.5 space-y-1 text-[10px] leading-relaxed text-muted">
                  <li>• Image-only or scanned PDFs without selectable text</li>
                  <li>• Legacy .doc files and password-protected files</li>
                </ul>
              </div>
            </div>

            <p className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-[#64748b]">
              <Check className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
              LinkedIn tip: use “Save to PDF” from your profile, then import it here. Company
              and job title order is corrected automatically for LinkedIn layouts.
            </p>
          </div>
        )}

        {stage === "parsing" && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-line bg-[#fbfcfe] px-5 py-10 text-center"
          >
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-line bg-white text-rust shadow-sm">
              <Loader2 className="size-5 animate-spin" strokeWidth={1.9} />
            </span>
            <p className="mt-3 text-[13px] font-semibold text-ink">Reading your resume…</p>
            <p className="mt-1 truncate px-4 text-[10.5px] text-muted">{fileName}</p>
            <p className="mx-auto mt-2 max-w-[300px] text-[10px] leading-relaxed text-[#64748b]">
              Extracting text, finding section headings, and mapping dates and bullets. Large
              documents can take a few seconds.
            </p>
          </div>
        )}

        {stage === "review" && parsed && personal && (
          <div className="space-y-5">
            <div className="rounded-xl border border-line bg-[#f8fafc] p-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-rust">
                  <FileText className="size-4" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-semibold text-ink">{fileName}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-line bg-white px-1.5 py-[1px] text-[8.5px] font-semibold tracking-[0.06em] text-muted uppercase">
                      {parsed.source === "pdf" ? "PDF" : "Word"}
                    </span>
                    {parsed.linkedin && (
                      <span className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-1.5 py-[1px] text-[8.5px] font-semibold tracking-[0.06em] text-[#1d4ed8] uppercase">
                        LinkedIn
                      </span>
                    )}
                    <span className="text-[9.5px] text-muted">
                      {pages ? `${pages} ${pages === 1 ? "page" : "pages"} · ` : ""}
                      {parsed.stats.sections} {parsed.stats.sections === 1 ? "section" : "sections"} ·{" "}
                      {parsed.stats.entries} {parsed.stats.entries === 1 ? "entry" : "entries"} ·{" "}
                      {parsed.stats.skills} {parsed.stats.skills === 1 ? "skill" : "skills"}
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={openPicker}>
                  Choose another
                </Button>
              </div>
              {truncated && (
                <p className="mt-2 rounded-md bg-[#fffbeb] px-2 py-1 text-[9.5px] text-[#92400e]">
                  Only the first 40 pages were read.
                </p>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5"
              >
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0 text-[#b91c1c]"
                  strokeWidth={1.9}
                />
                <p className="text-[10.5px] leading-relaxed text-[#991b1b]">{error}</p>
              </div>
            )}

            {parsed.warnings.length > 0 && (
              <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#92400e]">
                  <AlertTriangle className="size-3.5" strokeWidth={1.9} />
                  Check these before importing
                </p>
                <ul className="mt-1.5 space-y-1 text-[10px] leading-relaxed text-[#92400e]">
                  {parsed.warnings.map((warning) => (
                    <li key={warning}>• {warning}</li>
                  ))}
                </ul>
              </div>
            )}

            <section aria-labelledby="import-contact-heading">
              <h3
                id="import-contact-heading"
                className="text-[12px] font-semibold text-ink"
              >
                Contact details
              </h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Full name"
                  value={personal.fullName}
                  onChange={(event) => updatePersonal("fullName", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Job title"
                  value={personal.jobTitle}
                  onChange={(event) => updatePersonal("jobTitle", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Email"
                  type="email"
                  value={personal.email}
                  onChange={(event) => updatePersonal("email", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Phone"
                  value={personal.phone}
                  onChange={(event) => updatePersonal("phone", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Location"
                  value={personal.location}
                  onChange={(event) => updatePersonal("location", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Website"
                  value={personal.website}
                  onChange={(event) => updatePersonal("website", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="LinkedIn"
                  value={personal.linkedin}
                  onChange={(event) => updatePersonal("linkedin", event.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="GitHub"
                  value={personal.github}
                  onChange={(event) => updatePersonal("github", event.target.value)}
                  autoComplete="off"
                />
              </div>
            </section>

            <TextareaField
              label="Summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              rows={4}
              className="text-[11px] leading-relaxed"
            />

            <section aria-labelledby="import-sections-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id="import-sections-heading"
                  className="text-[12px] font-semibold text-ink"
                >
                  Sections
                </h3>
                <span className="text-[9.5px] text-muted">
                  {sections.filter((section) => section.included).length} of {sections.length}{" "}
                  included
                </span>
              </div>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#64748b]">
                Uncheck anything you don&apos;t want. Bullets and descriptions are kept as-is
                and can be edited in the CV after import.
              </p>

              <div className="mt-2 space-y-2.5">
                {sections.map((section) => (
                  <div
                    key={section.id}
                    className={cn(
                      "rounded-xl border border-line bg-white p-3 transition-opacity",
                      !section.included && "opacity-60",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={section.included}
                        onChange={(event) =>
                          updateSection(section.id, (current) => ({
                            ...current,
                            included: event.target.checked,
                          }))
                        }
                        className="mt-1 size-3.5 shrink-0 accent-rust"
                        aria-label={`Include ${section.title || "section"}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            value={section.title}
                            onChange={(event) =>
                              updateSection(section.id, (current) => ({
                                ...current,
                                title: event.target.value,
                              }))
                            }
                            disabled={!section.included}
                            aria-label="Section title"
                            className="field-input h-7 min-h-0 w-auto min-w-[120px] flex-1 px-2 py-0 text-[11px] font-medium disabled:opacity-70"
                          />
                          <span className="rounded-full bg-[#f1f5f9] px-1.5 py-[2px] text-[8.5px] font-semibold tracking-[0.06em] text-[#475569] uppercase">
                            {sectionKindLabel(section.kind)}
                          </span>
                          <span className="text-[9px] text-[#64748b]">
                            {sectionCountLabel(section)}
                          </span>
                        </div>

                        {section.included && section.entries.length > 0 && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <span className="text-[9px] text-[#64748b]">Mapped as</span>
                            <select
                              value={section.kind}
                              onChange={(event) =>
                                updateSection(section.id, (current) => ({
                                  ...current,
                                  kind: event.target.value as SectionKind,
                                }))
                              }
                              aria-label={`Section type for ${section.title || "section"}`}
                              className="field-input h-6 min-h-0 w-auto px-1.5 py-0 text-[9.5px]"
                            >
                              {ENTRY_KIND_OPTIONS.map((kind) => (
                                <option key={kind} value={kind}>
                                  {SECTION_PRESETS[kind].label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {section.included && section.entries.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {section.entries.map((entry) => (
                              <div
                                key={entry.id}
                                className="rounded-lg border border-line/70 bg-[#fbfcfe] p-2"
                              >
                                <div className="grid gap-1.5 sm:grid-cols-[1fr_1fr_auto]">
                                  <CompactInput
                                    value={entry.title}
                                    onChange={(value) =>
                                      updateEntry(section.id, entry.id, { title: value })
                                    }
                                    placeholder={
                                      section.kind === "education"
                                        ? "Degree / program"
                                        : section.kind === "experience"
                                          ? "Job title"
                                          : "Title"
                                    }
                                    ariaLabel="Entry title"
                                  />
                                  <CompactInput
                                    value={entry.subtitle}
                                    onChange={(value) =>
                                      updateEntry(section.id, entry.id, { subtitle: value })
                                    }
                                    placeholder={
                                      section.kind === "education"
                                        ? "School"
                                        : section.kind === "experience"
                                          ? "Company"
                                          : "Organisation"
                                    }
                                    ariaLabel="Entry organisation"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => swapEntry(section.id, entry.id)}
                                    className="h-8 rounded-md border border-line bg-white px-2 text-[9.5px] font-medium text-[#475569] transition-colors hover:border-rust/40 hover:bg-rust-soft hover:text-rust"
                                    title="Swap the title and organisation"
                                  >
                                    Swap
                                  </button>
                                </div>
                                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                  <CompactInput
                                    value={entry.startDate}
                                    onChange={(value) =>
                                      updateEntry(section.id, entry.id, { startDate: value })
                                    }
                                    placeholder="Start"
                                    ariaLabel="Start date"
                                  />
                                  <CompactInput
                                    value={entry.endDate}
                                    onChange={(value) =>
                                      updateEntry(section.id, entry.id, { endDate: value })
                                    }
                                    placeholder="End"
                                    ariaLabel="End date"
                                  />
                                  <CompactInput
                                    value={entry.location}
                                    onChange={(value) =>
                                      updateEntry(section.id, entry.id, { location: value })
                                    }
                                    placeholder="Location"
                                    ariaLabel="Location"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.included && !section.entries.length && section.skills.length > 0 && (
                          <div className="mt-2 flex max-h-28 flex-wrap gap-1 overflow-auto">
                            {section.skills.map((skill) => (
                              <span
                                key={skill.id}
                                className="rounded-md border border-line bg-[#f8fafc] px-1.5 py-[2px] text-[9.5px] text-[#475569]"
                              >
                                {skill.name}
                                {skill.description ? ` (${skill.description})` : ""}
                              </span>
                            ))}
                          </div>
                        )}

                        {section.included &&
                          !section.entries.length &&
                          !section.skills.length &&
                          section.content.trim() && (
                            <p className="mt-2 line-clamp-3 whitespace-pre-line text-[9.5px] leading-relaxed text-muted">
                              {section.content}
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                ))}

                {!sections.length && (
                  <div className="rounded-xl border border-dashed border-line-strong bg-[#fbfcfe] px-3 py-5 text-center text-[10.5px] text-muted">
                    No sections were detected. The contact details and summary can still be
                    imported.
                  </div>
                )}
              </div>
            </section>

            <details
              open={showRaw}
              onToggle={(event) => setShowRaw(event.currentTarget.open)}
              className="rounded-xl border border-line bg-[#fbfcfe] px-3 py-2.5"
            >
              <summary className="cursor-pointer text-[10.5px] font-medium text-ink-soft">
                Extracted text ({parsed.stats.lines} lines)
              </summary>
              <pre className="mt-2 max-h-64 overflow-auto rounded-lg border border-line bg-white p-2.5 text-[9.5px] leading-relaxed whitespace-pre-wrap text-muted">
                {parsed.rawText}
              </pre>
            </details>

            <p className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-[#64748b]">
              <Check className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
              The imported CV is added as a new CV. Your current CV and its design settings stay
              untouched.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
