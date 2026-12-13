"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3, History, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TEMPLATE_MAP } from "@/lib/constants";
import {
  clearHistory,
  deleteHistoryEntry,
  HISTORY_LIMIT,
  readHistory,
  recordSnapshot,
  type HistoryEntry,
} from "@/lib/history";
import type { ResumeDocument } from "@/lib/types";

function formatSaved(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Earlier autosave";
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} min ago`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)} hr ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function exactTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryDialog({
  open,
  recordId,
  current,
  onClose,
  onRestore,
  onNotify,
}: {
  open: boolean;
  recordId: string;
  current: ResumeDocument;
  onClose: () => void;
  onRestore: (document: ResumeDocument) => void;
  onNotify: (message: string) => void;
}) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [pendingClear, setPendingClear] = useState(false);

  useEffect(() => {
    if (!open) {
      setPendingClear(false);
      return;
    }
    setEntries(readHistory(recordId));
    setPendingClear(false);
  }, [open, recordId]);

  const uniqueCount = useMemo(
    () => new Set(entries.map((entry) => entry.savedAt)).size,
    [entries],
  );

  const restore = (entry: HistoryEntry) => {
    const restored: ResumeDocument = entry.document.personal.photo
      ? entry.document
      : {
          ...entry.document,
          personal: { ...entry.document.personal, photo: current.personal.photo },
        };
    // Keep the state being replaced, even if the last autosave checkpoint was
    // a few minutes old. Restore is also undoable from the editor toolbar.
    recordSnapshot(recordId, current, { force: true });
    onRestore(restored);
    onNotify(`Restored the version from ${formatSaved(entry.savedAt).toLowerCase()}`);
    onClose();
  };

  const remove = (entryId: string) => {
    setEntries(deleteHistoryEntry(recordId, entryId));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Version history"
      description={`Autosaved checkpoints for this CV, up to ${HISTORY_LIMIT} per resume. Restoring keeps a checkpoint of the version you replace.`}
      icon={<History className="size-[18px]" strokeWidth={1.8} />}
      className="max-w-lg"
      footer={
        entries.length ? (
          <>
            <Button
              variant="ghost"
              className="mr-auto text-[#b91c1c] hover:bg-[#fef2f2]"
              onClick={() => {
                if (!pendingClear) {
                  setPendingClear(true);
                  return;
                }
                clearHistory(recordId);
                setEntries([]);
                setPendingClear(false);
                onNotify("Version history cleared");
              }}
            >
              <Trash2 className="size-3.5" strokeWidth={1.8} />
              {pendingClear ? "Confirm clear" : "Clear history"}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </>
        ) : undefined
      }
    >
      <div className="px-5 py-4 sm:px-6">
        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong bg-[#fbfcfe] px-5 py-8 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white text-muted shadow-sm">
              <Clock3 className="size-4" strokeWidth={1.8} />
            </span>
            <p className="mt-3 text-[12px] font-semibold text-ink">No checkpoints yet</p>
            <p className="mx-auto mt-1 max-w-[280px] text-[10.5px] leading-relaxed text-muted">
              Keep editing. KriCV saves a checkpoint as you work, and you can restore one here if
              you change your mind.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {entries.map((entry) => {
              const template = TEMPLATE_MAP[entry.document.template];
              const name = entry.document.personal.fullName || "Untitled CV";
              const role = entry.document.personal.jobTitle;
              const sectionCount = entry.document.sections.filter(
                (section) => section.visible,
              ).length;
              return (
                <li
                  key={entry.id}
                  className="flex items-start gap-3 rounded-xl border border-line bg-white px-3 py-2.5 transition-colors hover:border-line-strong"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-rust">
                    <Clock3 className="size-3.5" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline gap-x-2 text-[11.5px] font-semibold text-ink">
                      {formatSaved(entry.savedAt)}
                      <span className="text-[9.5px] font-normal text-[#64748b]">
                        {exactTime(entry.savedAt)}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-muted">
                      {name}
                      {role ? ` · ${role}` : ""}
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-[#64748b]">
                      {template.name} · {sectionCount} visible{" "}
                      {sectionCount === 1 ? "section" : "sections"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => restore(entry)}
                      className="flex h-7 items-center gap-1 rounded-md border border-line bg-white px-2 text-[10px] font-medium text-ink-soft transition-colors hover:border-rust/40 hover:bg-rust-soft hover:text-rust"
                      aria-label={`Restore the version from ${exactTime(entry.savedAt)}`}
                    >
                      <RotateCcw className="size-3" strokeWidth={2} />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(entry.id)}
                      className="flex size-7 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                      aria-label={`Delete the checkpoint from ${exactTime(entry.savedAt)}`}
                      title="Delete checkpoint"
                    >
                      <Trash2 className="size-3.5" strokeWidth={1.8} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-3 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-[#64748b]">
          <History className="mt-0.5 size-3 shrink-0" strokeWidth={1.8} />
          {uniqueCount
            ? "Checkpoints stay in this browser only. Profile photos are kept from the current CV when restoring."
            : "History is stored in this browser. Nothing is uploaded."}
        </p>
      </div>
    </Modal>
  );
}
