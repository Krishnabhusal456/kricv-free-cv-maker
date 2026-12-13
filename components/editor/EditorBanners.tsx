"use client";

import NextLink from "next/link";
import {
  AlertTriangle,
  Database,
  HardDriveDownload,
  ShieldAlert,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { StorageFailureReason } from "@/lib/storage";

function failureMessage(reason: StorageFailureReason): string {
  if (reason === "quota") {
    return "This browser is out of storage space, so new edits are not being saved.";
  }
  if (reason === "unavailable") {
    return "This browser is blocking local storage, so new edits are not being saved.";
  }
  return "KriCV could not save to this browser, so new edits are not being saved.";
}

export function EditorBanners({
  saveError,
  corruption,
  corruptBackupKey,
  backupDue,
  hasBackup,
  onRetrySave,
  onDownloadAll,
  onFreeHistory,
  onDownloadCorrupt,
  onDismissCorruption,
  onDownloadBackup,
  onOpenBackup,
  onDismissNudge,
}: {
  saveError: StorageFailureReason | null;
  corruption: boolean;
  corruptBackupKey: string | null;
  backupDue: boolean;
  hasBackup: boolean;
  onRetrySave: () => void;
  onDownloadAll: () => void;
  onFreeHistory: () => void;
  onDownloadCorrupt: () => void;
  onDismissCorruption: () => void;
  onDownloadBackup: () => void;
  onOpenBackup: () => void;
  onDismissNudge: () => void;
}) {
  if (saveError) {
    return (
      <div
        role="alert"
        className="no-print flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#fecaca] bg-[#fef2f2] px-4 py-2.5"
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[#b91c1c]">
          <AlertTriangle className="size-3.5" strokeWidth={2} />
        </span>
        <p className="min-w-[240px] flex-1 text-[10.5px] leading-relaxed text-[#991b1b]">
          <strong className="font-semibold">{failureMessage(saveError)}</strong>{" "}
          Download every CV now, then free space or check browser permissions.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Button size="sm" variant="danger" onClick={onDownloadAll}>
            Download all CVs
          </Button>
          <Button size="sm" variant="secondary" onClick={onFreeHistory}>
            Free history space
          </Button>
          <Button size="sm" variant="ghost" onClick={onRetrySave}>
            Retry save
          </Button>
          <NextLink
            href="/data-and-backups"
            className="inline-flex h-8 items-center rounded-lg px-2 text-[10.5px] font-medium text-[#991b1b] hover:underline"
          >
            Help
          </NextLink>
        </div>
      </div>
    );
  }

  if (corruption) {
    return (
      <div
        role="alert"
        className="no-print flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#fde68a] bg-[#fffbeb] px-4 py-2.5"
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[#b45309]">
          <ShieldAlert className="size-3.5" strokeWidth={2} />
        </span>
        <p className="min-w-[240px] flex-1 text-[10.5px] leading-relaxed text-[#92400e]">
          <strong className="font-semibold">Some saved CV data could not be read.</strong>{" "}
          {corruptBackupKey
            ? "The unreadable data was preserved as a raw copy before a sample CV opened."
            : "The editor opened with a sample CV. Storage was too full to preserve a raw copy."}
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {corruptBackupKey && (
            <Button size="sm" variant="secondary" onClick={onDownloadCorrupt}>
              Download raw copy
            </Button>
          )}
          <NextLink
            href="/data-and-backups"
            className="inline-flex h-8 items-center rounded-lg px-2 text-[10.5px] font-medium text-[#92400e] hover:underline"
          >
            Recovery guide
          </NextLink>
          <button
            type="button"
            onClick={onDismissCorruption}
            className="flex size-8 items-center justify-center rounded-lg text-[#92400e] transition-colors hover:bg-white"
            aria-label="Dismiss data recovery notice"
          >
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    );
  }

  if (!backupDue) return null;

  return (
    <div
      role="status"
      className="no-print flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#dbeafe] bg-[#eff6ff] px-4 py-2.5"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-rust">
        <HardDriveDownload className="size-3.5" strokeWidth={1.9} />
      </span>
      <p className="min-w-[240px] flex-1 text-[10.5px] leading-relaxed text-[#1e3a8a]">
        <strong className="font-semibold">
          {hasBackup ? "Your last backup is getting old." : "You have not downloaded a backup yet."}
        </strong>{" "}
        A JSON file is the only copy that survives cleared browser data or a new device.
      </p>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <Button size="sm" variant="primary" onClick={onDownloadBackup}>
          <Database className="size-3.5" strokeWidth={1.9} />
          Download backup
        </Button>
        <Button size="sm" variant="secondary" onClick={onOpenBackup}>
          Backup settings
        </Button>
        <button
          type="button"
          onClick={onDismissNudge}
          className="inline-flex h-8 items-center rounded-lg px-2 text-[10.5px] font-medium text-[#1e40af] transition-colors hover:bg-white"
        >
          Not now
        </button>
      </div>
    </div>
  );
}
