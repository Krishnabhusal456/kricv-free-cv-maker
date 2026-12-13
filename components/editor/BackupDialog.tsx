"use client";

import { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Database,
  FileDown,
  Files,
  HardDriveDownload,
  Loader2,
  Unplug,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  formatStorageSize,
  markBackupCompleted,
  type BackupMeta,
} from "@/lib/backup";
import {
  chooseBackupFile,
  disableFileBackup,
  getStoredFileBackup,
  isFileBackupSupported,
  writeLibraryBackupFile,
  type StoredFileBackup,
} from "@/lib/file-backup";
import {
  getStorageEstimate,
  localStorageByteUsage,
} from "@/lib/storage";
import type { ResumeLibrary } from "@/lib/types";
import { cn } from "@/lib/utils";

function formatWhen(iso: string | null): string {
  if (!iso) return "No backup yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No backup yet";
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} min ago`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)} hr ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function exactTime(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function permissionLabel(permission: StoredFileBackup["permission"]): string {
  if (permission === "granted") return "Connected";
  if (permission === "denied") return "Permission denied";
  if (permission === "prompt") return "Needs permission";
  return "Permission unknown";
}

export function BackupDialog({
  open,
  onClose,
  library,
  meta,
  onMetaChange,
  onDownloadActive,
  onDownloadAll,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  library: ResumeLibrary;
  meta: BackupMeta;
  onMetaChange: (meta: BackupMeta) => void;
  onDownloadActive: () => void;
  onDownloadAll: () => void;
  onNotify: (message: string, tone?: "success" | "error") => void;
}) {
  const [stored, setStored] = useState<StoredFileBackup | null>(null);
  const [estimate, setEstimate] = useState<{ usage: number; quota: number } | null>(null);
  const [localBytes, setLocalBytes] = useState(0);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState<"choose" | "write" | "disable" | null>(null);
  const supported = isFileBackupSupported();

  const refresh = useCallback(async () => {
    const [file, storageEstimate] = await Promise.all([
      getStoredFileBackup(),
      getStorageEstimate(),
    ]);
    setStored(file);
    setEstimate(storageEstimate);
    setLocalBytes(localStorageByteUsage());
    setChecked(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setBusy(null);
      return;
    }
    setChecked(false);
    void refresh();
  }, [open, refresh]);

  const choose = async () => {
    setBusy("choose");
    try {
      const result = await chooseBackupFile();
      if (!result.ok) {
        if (result.reason !== "cancelled") {
          onNotify("Could not connect a backup file in this browser", "error");
        }
        return;
      }

      const next = {
        ...meta,
        autoBackupEnabled: true,
        autoBackupFileName: result.fileName ?? "kricv-backups.json",
      };
      onMetaChange(next);

      const written = await writeLibraryBackupFile(library, { requestPermission: true });
      if (written.ok) {
        onMetaChange(markBackupCompleted(next));
        onNotify("Automatic backup connected and first copy written");
      } else {
        onNotify("File connected. Use “Back up now” to write the first copy.", "error");
      }
      await refresh();
    } finally {
      setBusy(null);
    }
  };

  const writeNow = async () => {
    setBusy("write");
    try {
      const result = await writeLibraryBackupFile(library, { requestPermission: true });
      if (result.ok) {
        onMetaChange(markBackupCompleted(meta));
        onNotify("Backup file updated");
      } else if (result.reason === "permission") {
        onNotify("Allow file access when your browser asks, then try again", "error");
      } else if (result.reason === "unconfigured") {
        onNotify("The backup file connection was lost. Choose a file again.", "error");
        await refresh();
      } else if (result.reason !== "cancelled") {
        onNotify("Could not write the backup file", "error");
      }
      await refresh();
    } finally {
      setBusy(null);
    }
  };

  const turnOff = async () => {
    setBusy("disable");
    try {
      await disableFileBackup();
      onMetaChange({
        ...meta,
        autoBackupEnabled: false,
        autoBackupFileName: null,
      });
      await refresh();
      onNotify("Automatic file backup turned off");
    } finally {
      setBusy(null);
    }
  };

  const usagePercent =
    estimate && estimate.quota > 0
      ? Math.min(100, Math.round((estimate.usage / estimate.quota) * 100))
      : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Backup & recovery"
      description="Keep a copy outside this browser, and recover if storage fails."
      icon={<HardDriveDownload className="size-[18px]" strokeWidth={1.8} />}
      className="max-w-xl"
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className="space-y-5 px-5 py-5 sm:px-6">
        <section aria-labelledby="auto-backup-heading">
          <h3
            id="auto-backup-heading"
            className="flex items-center gap-2 text-[12px] font-semibold text-ink"
          >
            <HardDriveDownload className="size-3.5 text-rust" strokeWidth={1.9} />
            Automatic file backup
          </h3>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            Write the entire CV library to a JSON file you choose. Edits are written after the
            local autosave, so the file stays current. Nothing is uploaded.
          </p>

          {!supported ? (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#b45309]" strokeWidth={1.9} />
              <p className="text-[10.5px] leading-relaxed text-[#92400e]">
                This browser does not offer the File System Access API. Automatic file backup works
                in desktop Chrome and Edge. Use the manual downloads below in Safari or Firefox.
              </p>
            </div>
          ) : meta.autoBackupEnabled && stored ? (
            <div className="mt-3 rounded-xl border border-line bg-[#f8fafc] p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-[11.5px] font-semibold text-ink">
                    <FileDown className="size-3.5 shrink-0 text-rust" strokeWidth={1.9} />
                    {stored?.fileName ?? meta.autoBackupFileName ?? "Backup file"}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] font-medium",
                        stored?.permission === "granted"
                          ? "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]"
                          : "border-[#fde68a] bg-[#fffbeb] text-[#92400e]",
                      )}
                    >
                      {stored?.permission === "granted" ? (
                        <Check className="size-2.5" strokeWidth={2.8} />
                      ) : (
                        <Unplug className="size-2.5" strokeWidth={2.2} />
                      )}
                      {permissionLabel(stored?.permission ?? "unknown")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="size-3" strokeWidth={1.8} />
                      {meta.lastBackupAt
                        ? `Last backup ${formatWhen(meta.lastBackupAt).toLowerCase()}`
                        : "No backup written yet"}
                    </span>
                  </p>
                  {exactTime(meta.lastBackupAt) && (
                    <p className="mt-0.5 text-[9.5px] text-[#64748b]">
                      {exactTime(meta.lastBackupAt)}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => void writeNow()}
                  disabled={busy !== null}
                >
                  {busy === "write" ? (
                    <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                  ) : (
                    <HardDriveDownload className="size-3.5" strokeWidth={1.9} />
                  )}
                  Back up now
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void choose()}
                  disabled={busy !== null}
                >
                  Change file
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void turnOff()}
                  disabled={busy !== null}
                >
                  {busy === "disable" ? (
                    <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                  ) : null}
                  Turn off
                </Button>
              </div>
            </div>
          ) : meta.autoBackupEnabled && !checked ? (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-[#f8fafc] px-3 py-2.5">
              <Loader2 className="size-3.5 animate-spin text-muted" strokeWidth={2} />
              <p className="text-[10.5px] text-muted">Checking the saved file connection…</p>
            </div>
          ) : meta.autoBackupEnabled ? (
            <div className="mt-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0 text-[#b45309]"
                  strokeWidth={1.9}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-semibold text-[#92400e]">
                    Backup file connection lost
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#92400e]">
                    {meta.autoBackupFileName
                      ? `This browser no longer has access to “${meta.autoBackupFileName}”. `
                      : "This browser no longer has the saved file handle. "}
                    Choose the file again to reconnect. Manual downloads below still work.
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void choose()}
                  disabled={busy !== null}
                >
                  {busy === "choose" ? (
                    <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                  ) : (
                    <HardDriveDownload className="size-3.5" strokeWidth={1.9} />
                  )}
                  Reconnect file
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void turnOff()}
                  disabled={busy !== null}
                >
                  {busy === "disable" ? (
                    <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                  ) : null}
                  Turn off
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line-strong bg-[#fbfcfe] px-3 py-3">
              <p className="text-[10.5px] leading-relaxed text-muted">
                No file connected. Choose one and your browser will ask for permission.
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void choose()}
                disabled={busy !== null}
              >
                {busy === "choose" ? (
                  <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                ) : (
                  <HardDriveDownload className="size-3.5" strokeWidth={1.9} />
                )}
                Choose file
              </Button>
            </div>
          )}
        </section>

        <section aria-labelledby="manual-backup-heading" className="border-t border-line pt-4">
          <h3
            id="manual-backup-heading"
            className="flex items-center gap-2 text-[12px] font-semibold text-ink"
          >
            <Files className="size-3.5 text-rust" strokeWidth={1.9} />
            Manual JSON backup
          </h3>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            Download a copy now, or export the whole library before clearing browser data, changing
            devices, or troubleshooting storage.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={onDownloadActive}>
              <FileDown className="size-3.5" strokeWidth={1.9} />
              This CV
            </Button>
            <Button size="sm" variant="secondary" onClick={onDownloadAll}>
              <Files className="size-3.5" strokeWidth={1.9} />
              All CVs
            </Button>
          </div>
          <p className="mt-2 text-[9.5px] leading-relaxed text-[#64748b]">
            Both formats can be imported from the editor menu. “All CVs” preserves the full library,
            including every CV and its settings.
          </p>
        </section>

        <section aria-labelledby="storage-heading" className="border-t border-line pt-4">
          <h3
            id="storage-heading"
            className="flex items-center gap-2 text-[12px] font-semibold text-ink"
          >
            <Database className="size-3.5 text-rust" strokeWidth={1.9} />
            Storage health
          </h3>
          <div className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
            <p>
              KriCV data in this browser: <strong className="text-ink">{formatStorageSize(localBytes)}</strong>
              {estimate && estimate.quota > 0 ? (
                <>
                  {" "}
                  · Browser estimate: <strong className="text-ink">{formatStorageSize(estimate.usage)}</strong>{" "}
                  of {formatStorageSize(estimate.quota)}
                  {usagePercent !== null ? ` (${usagePercent}%)` : ""}
                </>
              ) : null}
            </p>
            <p>
              If saving fails, download all CVs immediately. Then remove unused CVs or profile photos
              and free older history checkpoints. A corrupt saved library is preserved as a raw
              backup before the editor starts fresh.
            </p>
          </div>
          <NextLink
            href="/data-and-backups"
            className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-medium text-rust hover:underline"
          >
            Read the data and backup guide
          </NextLink>
        </section>
      </div>
    </Modal>
  );
}
