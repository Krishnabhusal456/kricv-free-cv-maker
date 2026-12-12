"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock3,
  Copy,
  FilePlus2,
  Files,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  COVER_LETTER_TEMPLATE_MAP,
  type CoverLetterRecord,
} from "@/lib/cover-letter";
import { cn, getInitials } from "@/lib/utils";

function formatUpdated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Saved locally";
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "Updated just now";
  if (diff < 3_600_000) return `Updated ${Math.round(diff / 60_000)} min ago`;
  if (diff < 86_400_000) return `Updated ${Math.round(diff / 3_600_000)} hr ago`;
  return `Updated ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

export function CoverLetterLibraryDialog({
  open,
  onClose,
  letters,
  activeId,
  onSelect,
  onCreate,
  onUseSample,
  onDuplicate,
  onRename,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  letters: CoverLetterRecord[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onUseSample: () => void;
  onDuplicate: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setEditingId(null);
      setDraft("");
    }
  }, [open]);

  useEffect(() => {
    if (editingId) inputRef.current?.focus();
  }, [editingId]);

  const startRename = (record: CoverLetterRecord) => {
    setEditingId(record.id);
    setDraft(record.name);
  };

  const commitRename = () => {
    if (editingId) {
      const name = draft.trim();
      if (name) onRename(editingId, name);
    }
    setEditingId(null);
    setDraft("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="My cover letters"
      description="Every letter lives in this browser. Switch between applications, duplicate a version, or start fresh."
      icon={<Files className="size-[18px]" strokeWidth={1.8} />}
      className="sm:max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} className="mr-auto hidden sm:inline-flex">
            Close
          </Button>
          <Button variant="secondary" onClick={onUseSample}>
            <Sparkles className="size-3.5" strokeWidth={1.9} />
            Add sample letter
          </Button>
          <Button variant="primary" onClick={onCreate}>
            <FilePlus2 className="size-3.5" strokeWidth={1.9} />
            New blank letter
          </Button>
        </>
      }
    >
      <div className="space-y-2 p-4 sm:p-5">
        {letters.map((record) => {
          const active = record.id === activeId;
          const editing = editingId === record.id;
          const template = COVER_LETTER_TEMPLATE_MAP[record.letter.design.template];
          const canDelete = letters.length > 1;
          const person = record.letter.personal.fullName.trim();
          const company = record.letter.recipient.company.trim();

          return (
            <div
              key={record.id}
              className={cn(
                "rounded-xl border bg-white p-2.5 transition-colors",
                active ? "border-rust/45 bg-[#ffffff]" : "border-line hover:border-line-strong",
              )}
            >
              <div className="flex items-center gap-2.5">
                {editing ? (
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eef2f7] text-[11px] font-semibold text-[#475569]">
                      {getInitials(person || record.name || "Letter")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <input
                        ref={inputRef}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value.slice(0, 80))}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") commitRename();
                          if (event.key === "Escape") setEditingId(null);
                        }}
                        className="field-input h-8 min-h-0 py-1 text-[12px]"
                        aria-label="Cover letter name"
                      />
                      <span className="mt-0.5 block text-[10px] text-[#64748b]">
                        Press Enter to save
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(record.id);
                      onClose();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
                    aria-label={`Open ${record.name}`}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                        active ? "bg-rust text-white" : "bg-[#eef2f7] text-[#475569]",
                      )}
                    >
                      {getInitials(person || record.name || "Letter")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-semibold text-ink">
                          {record.name || "Untitled cover letter"}
                        </span>
                        {active && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#f0fdf4] px-1.5 py-0.5 text-[8px] font-semibold tracking-[0.05em] text-[#15803d] uppercase">
                            <Check className="size-2" strokeWidth={3} />
                            Open
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-[#64748b]">
                        <Clock3 className="size-2.5" strokeWidth={1.9} />
                        {formatUpdated(record.updatedAt)}
                        <span aria-hidden="true">·</span>
                        {template.name}
                        {company ? (
                          <>
                            <span aria-hidden="true">·</span>
                            {company}
                          </>
                        ) : null}
                      </span>
                    </span>
                  </button>
                )}

                <div className="flex shrink-0 items-center gap-0.5">
                  {editing ? (
                    <>
                      <button
                        type="button"
                        onClick={commitRename}
                        className="flex size-7 items-center justify-center rounded-md text-[#15803d] hover:bg-[#f0fdf4]"
                        aria-label="Save name"
                        title="Save name"
                      >
                        <Check className="size-3.5" strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex size-7 items-center justify-center rounded-md text-[#64748b] hover:bg-[#f1f5f9]"
                        aria-label="Cancel rename"
                        title="Cancel"
                      >
                        <X className="size-3.5" strokeWidth={2} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startRename(record)}
                        className="flex size-7 items-center justify-center rounded-md text-[#64748b] hover:bg-[#f1f5f9] hover:text-ink-soft"
                        aria-label={`Rename ${record.name}`}
                        title="Rename"
                      >
                        <Pencil className="size-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(record.id)}
                        className="flex size-7 items-center justify-center rounded-md text-[#64748b] hover:bg-[#f1f5f9] hover:text-ink-soft"
                        aria-label={`Duplicate ${record.name}`}
                        title="Duplicate"
                      >
                        <Copy className="size-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(record.id)}
                        disabled={!canDelete}
                        className="flex size-7 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c] disabled:pointer-events-none disabled:opacity-30"
                        aria-label={`Delete ${record.name}`}
                        title={canDelete ? "Delete" : "Keep at least one letter"}
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.8} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <p className="px-1 pt-1 text-[10px] leading-relaxed text-[#64748b]">
          Letters autosave to this browser as you type. Duplicate one before tailoring it for a
          different role.
        </p>
      </div>
    </Modal>
  );
}
