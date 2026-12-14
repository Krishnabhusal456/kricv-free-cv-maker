"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import NextLink from "next/link";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  FileDown,
  FileJson2,
  FilePlus2,
  Files,
  FileText,
  HardDriveDownload,
  History,
  Loader2,
  Mail,
  MoreHorizontal,
  Redo2,
  Share2,
  Sparkles,
  Undo2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TEMPLATE_MAP } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ResumeDocument } from "@/lib/types";
import type { SaveState } from "@/components/editor/types";

type TriggerProps = {
  onClick: () => void;
  "aria-expanded": boolean;
  "aria-haspopup": "menu";
};

function MenuPopover({
  trigger,
  children,
  panelClassName,
}: {
  trigger: (props: TriggerProps) => ReactNode;
  children: (close: () => void) => ReactNode;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      {trigger({
        onClick: () => setOpen((value) => !value),
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      {open && (
        <div
          role="menu"
          className={cn(
            "animate-menu-in absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)]",
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  description,
  onClick,
  danger = false,
}: {
  icon: ReactNode;
  label: string;
  description?: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
        danger ? "text-[#b91c1c] hover:bg-[#fef2f2]" : "text-ink hover:bg-[#f1f5f9]",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-line/80 bg-[#fbfcfe]",
          danger && "border-[#fecaca] bg-[#fef2f2]",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium">{label}</span>
        {description && (
          <span className="mt-0.5 block text-[11px] leading-snug text-muted">{description}</span>
        )}
      </span>
    </button>
  );
}

function savedAgo(lastSavedAt: number, now: number): string {
  const diff = Math.max(0, now - lastSavedAt);
  if (diff < 60_000) return "Saved just now";
  if (diff < 3_600_000) return `Saved ${Math.max(1, Math.round(diff / 60_000))}m ago`;
  if (diff < 86_400_000) return `Saved ${Math.round(diff / 3_600_000)}h ago`;
  return `Saved ${new Date(lastSavedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })}`;
}

function SaveIndicator({
  state,
  lastSavedAt,
  onSave,
}: {
  state: SaveState;
  lastSavedAt: number | null;
  onSave: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (state !== "saved") return;
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, [state]);

  const label =
    state === "saving"
      ? "Saving…"
      : state === "error"
        ? "Save failed"
        : state === "saved"
          ? lastSavedAt
            ? savedAgo(lastSavedAt, now)
            : "Saved"
          : "Autosave";

  return (
    <button
      type="button"
      onClick={onSave}
      title={label === "Save failed" ? "Could not save — open backup & recovery" : "Saved to this browser. Click to save now."}
      className={cn(
        "group flex h-8 max-w-[150px] items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-medium transition-colors sm:max-w-none",
        state === "error"
          ? "text-[#b91c1c] hover:bg-[#fef2f2]"
          : "text-muted hover:bg-[#f1f5f9] hover:text-ink-soft",
      )}
    >
      {state === "saving" ? (
        <Loader2 className="size-3.5 shrink-0 animate-spin" strokeWidth={2} />
      ) : state === "error" ? (
        <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
      ) : state === "saved" ? (
        <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
          <Check className="size-2.5" strokeWidth={2.8} />
        </span>
      ) : (
        <span className="size-1.5 shrink-0 rounded-full bg-[#cbd5e1]" />
      )}
      <span className="hidden truncate sm:inline">{label}</span>
    </button>
  );
}

export function TopBar({
  document,
  recordName,
  recordCount,
  saveState,
  lastSavedAt,
  undoCount,
  redoCount,
  exporting,
  onOpenLibrary,
  onOpenHistory,
  onOpenBackup,
  onUndo,
  onRedo,
  onSave,
  onShare,
  onExportPdf,
  onExportWord,
  onExportJson,
  onNewResume,
  onLoadSample,
  onImport,
  onImportResume,
}: {
  document: ResumeDocument;
  recordName: string;
  recordCount: number;
  saveState: SaveState;
  lastSavedAt: number | null;
  undoCount: number;
  redoCount: number;
  exporting: boolean;
  onOpenLibrary: () => void;
  onOpenHistory: () => void;
  onOpenBackup: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onShare: () => void;
  onExportPdf: () => void;
  onExportWord: () => void;
  onExportJson: () => void;
  onNewResume: () => void;
  onLoadSample: () => void;
  onImport: () => void;
  onImportResume: () => void;
}) {
  const template = TEMPLATE_MAP[document.template];
  const pageLabel = document.format.pageSize === "letter" ? "Letter" : "A4";

  return (
    <header className="no-print relative z-40 flex h-16 shrink-0 items-center justify-between border-b border-line bg-white/90 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-ink shadow-[0_2px_6px_rgba(15,23,42,0.22)]">
            <span className="font-display text-[17px] leading-none font-bold text-white">K</span>
            <span className="absolute right-[3px] bottom-[3px] size-[5px] rounded-full bg-rust" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="hidden font-display text-[21px] leading-none font-bold tracking-[-0.035em] text-ink sm:inline">
              KriCV
            </span>
            <span className="hidden text-[9px] font-semibold tracking-[0.17em] text-[#64748b] uppercase md:inline">
              Free CV maker
            </span>
          </div>
        </div>

        <span className="hidden h-5 w-px bg-line lg:block" aria-hidden="true" />

        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={onOpenLibrary}
            data-testid="library-trigger"
            className="flex h-8 min-w-0 items-center gap-1.5 rounded-lg border border-transparent px-1.5 text-left transition-colors hover:border-line hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
            title="Switch, rename, or duplicate CVs"
          >
            <Files className="size-3.5 shrink-0 text-[#64748b]" strokeWidth={1.8} aria-hidden="true" />
            <span className="max-w-[150px] truncate text-[12.5px] font-medium text-ink-soft lg:max-w-[230px]">
              {recordName || document.personal.fullName || "Untitled resume"}
            </span>
            <span className="hidden shrink-0 rounded-full border border-line bg-[#f1f5f9] px-1.5 py-[2px] text-[8.5px] font-semibold text-[#475569] lg:inline">
              {recordCount} {recordCount === 1 ? "CV" : "CVs"}
            </span>
            <ChevronDown className="size-3 shrink-0 text-[#64748b]" strokeWidth={2} aria-hidden="true" />
          </button>
          <span className="hidden rounded-full border border-line bg-white px-2 py-[3px] text-[9px] font-semibold tracking-[0.08em] text-muted uppercase xl:inline">
            {template.name}
          </span>
        </div>

        <SaveIndicator state={saveState} lastSavedAt={lastSavedAt} onSave={onSave} />

        <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={undoCount === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo last change"
            className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30"
          >
            <Undo2 className="size-4" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={redoCount === 0}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo last change"
            className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[#f1f5f9] hover:text-ink-soft focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30"
          >
            <Redo2 className="size-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <MenuPopover
          panelClassName="w-[270px]"
          trigger={(props) => (
            <button
              type="button"
              className="icon-button size-8 sm:size-9"
              aria-label="More options"
              {...props}
            >
              <MoreHorizontal className="size-4.5" strokeWidth={1.8} />
            </button>
          )}
        >
          {(close) => (
            <>
              <MenuItem
                icon={<Files className="size-3.5" strokeWidth={1.8} />}
                label="My resumes"
                description="Switch, rename, or duplicate CVs"
                onClick={() => {
                  close();
                  onOpenLibrary();
                }}
              />
              <MenuItem
                icon={<History className="size-3.5" strokeWidth={1.8} />}
                label="Version history"
                description="Restore an earlier autosave"
                onClick={() => {
                  close();
                  onOpenHistory();
                }}
              />
              <MenuItem
                icon={<HardDriveDownload className="size-3.5" strokeWidth={1.8} />}
                label="Backup & recovery"
                description="Automatic file backup and all-CV export"
                onClick={() => {
                  close();
                  onOpenBackup();
                }}
              />
              <div className="mx-2 my-1.5 border-t border-line" />
              <MenuItem
                icon={<FilePlus2 className="size-3.5" strokeWidth={1.8} />}
                label="New blank CV"
                description="Creates a separate CV in your library"
                onClick={() => {
                  close();
                  onNewResume();
                }}
              />
              <MenuItem
                icon={<Sparkles className="size-3.5" strokeWidth={1.8} />}
                label="Add sample CV"
                description="A complete example to explore"
                onClick={() => {
                  close();
                  onLoadSample();
                }}
              />
              <MenuItem
                icon={<FileText className="size-3.5" strokeWidth={1.8} />}
                label="Import PDF or Word"
                description="Bring in an existing resume"
                onClick={() => {
                  close();
                  onImportResume();
                }}
              />
              <MenuItem
                icon={<Upload className="size-3.5" strokeWidth={1.8} />}
                label="Import JSON"
                description="Add a previous backup as a new CV"
                onClick={() => {
                  close();
                  onImport();
                }}
              />
              <div className="mx-2 my-1.5 border-t border-line" />
              <NextLink
                href="/cover-letter"
                role="menuitem"
                onClick={close}
                className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-ink transition-colors hover:bg-[#f1f5f9] focus-visible:bg-[#f1f5f9] focus-visible:outline-none"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-line/80 bg-[#fbfcfe]">
                  <Mail className="size-3.5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium">Cover letter maker</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                    Write a matching letter for this application
                  </span>
                </span>
              </NextLink>
              <div className="mx-2 my-1.5 border-t border-line" />
              <p className="px-2.5 pb-1 text-[10px] leading-relaxed text-[#64748b]">
                Everything is stored locally in this browser.
              </p>
            </>
          )}
        </MenuPopover>

        <MenuPopover
          panelClassName="w-[280px]"
          trigger={(props) => (
            <Button
              variant="secondary"
              className="h-8 gap-1.5 px-2.5 sm:h-9 sm:px-3"
              disabled={exporting}
              aria-label="Export resume"
              {...props}
            >
              {exporting ? (
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
              ) : (
                <Download className="size-3.5" strokeWidth={1.9} />
              )}
              <span className="hidden sm:inline">Export</span>
              <ChevronDown className="hidden size-3 text-muted sm:block" strokeWidth={2} />
            </Button>
          )}
        >
          {(close) => (
            <>
              <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold tracking-[0.13em] text-[#64748b] uppercase">
                Download
              </p>
              <MenuItem
                icon={<FileDown className="size-3.5" strokeWidth={1.8} />}
                label="PDF"
                description={`Print-ready, ${pageLabel} format`}
                onClick={() => {
                  close();
                  onExportPdf();
                }}
              />
              <MenuItem
                icon={<FileText className="size-3.5" strokeWidth={1.8} />}
                label="Word document"
                description="Editable .docx file"
                onClick={() => {
                  close();
                  onExportWord();
                }}
              />
              <MenuItem
                icon={<FileJson2 className="size-3.5" strokeWidth={1.8} />}
                label="JSON backup"
                description="Your raw resume data"
                onClick={() => {
                  close();
                  onExportJson();
                }}
              />
            </>
          )}
        </MenuPopover>

        <Button
          variant="primary"
          onClick={onShare}
          className="h-8 gap-1.5 px-2.5 sm:h-9 sm:px-3.5"
          aria-label="Share a local snapshot"
        >
          <Share2 className="size-3.5" strokeWidth={1.9} />
          <span className="hidden sm:inline">Share</span>
        </Button>
      </div>
    </header>
  );
}
