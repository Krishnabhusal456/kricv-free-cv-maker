"use client";

import { useEffect, useState } from "react";
import { ArrowRight, FileInput, Loader2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { loadLibrary } from "@/lib/storage";
import type { ResumeRecord } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

export function CvImportDialog({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (record: ResumeRecord) => void;
}) {
  const [records, setRecords] = useState<ResumeRecord[] | null>(null);

  useEffect(() => {
    if (!open) return;
    setRecords(null);
    // Read on open so a CV created in another tab is importable without a reload.
    const loaded = loadLibrary();
    const frame = window.requestAnimationFrame(() => setRecords(loaded.records));
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import from My CV"
      description="Choose a CV from your KriCV library. Contact details and background facts are copied into this letter — your custom wording stays untouched."
      icon={<FileInput className="size-[18px]" strokeWidth={1.8} />}
      className="sm:max-w-lg"
      footer={
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="p-4 sm:p-5">
        {records === null ? (
          <div className="flex items-center justify-center gap-2 py-10 text-[11.5px] text-muted">
            <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
            Reading your CV library…
          </div>
        ) : records.length ? (
          <div className="space-y-2">
            {records.map((record) => {
              const name = record.document.personal.fullName.trim();
              const role = record.document.personal.jobTitle.trim();
              return (
                <button
                  key={record.id}
                  type="button"
                  onClick={() => {
                    onImport(record);
                    onClose();
                  }}
                  className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition-colors hover:border-rust/45 hover:bg-[#fbfcfe] focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rust-soft text-[12px] font-semibold text-rust">
                    {getInitials(name || record.name || "CV")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold text-ink">
                      {record.name || "Untitled CV"}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {[name, role].filter(Boolean).join(" · ") || "CV in your library"}
                    </span>
                  </span>
                  <ArrowRight
                    className={cn(
                      "size-4 shrink-0 text-[#94a3b8] transition-transform",
                      "group-hover:translate-x-0.5 group-hover:text-rust",
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line-strong bg-[#f8fafc] px-5 py-10 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white text-muted shadow-sm">
              <UserRound className="size-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <p className="mt-3 text-[12.5px] font-semibold text-ink">No CVs found yet</p>
            <p className="mx-auto mt-1 max-w-[280px] text-[11px] leading-relaxed text-muted">
              You can still build this letter from scratch. Create a CV first if you want to
              import your background automatically.
            </p>
          </div>
        )}

        <div className="mt-4 rounded-lg border border-line bg-[#f8fafc] px-3 py-2.5">
          <p className="text-[10px] leading-relaxed text-[#475569]">
            <span className="font-semibold text-ink">What gets imported:</span> name, email,
            phone, location, LinkedIn, website, education, experience, skills, projects, awards,
            certifications, and publications. Nothing is uploaded.
          </p>
        </div>
      </div>
    </Modal>
  );
}
