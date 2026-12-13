import {
  createLibraryBackup,
  normalizeDocument,
  parseLibraryBackup,
} from "@/lib/storage";
import type { ResumeDocument, ResumeLibrary } from "@/lib/types";
import { downloadBlob, filenameFor } from "@/lib/utils";

export type BackupImport =
  | { kind: "document"; document: ResumeDocument }
  | { kind: "library"; library: ResumeLibrary };

export function downloadJson(document: ResumeDocument): void {
  const payload = {
    ...document,
    meta: {
      ...document.meta,
      exportedAt: new Date().toISOString(),
    },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  downloadBlob(blob, filenameFor(document, "json"));
}

export function downloadLibraryJson(library: ResumeLibrary): void {
  const payload = createLibraryBackup(library);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const date = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, `KriCV_All_CVs_${date}.json`);
}

export async function readBackupFile(file: File): Promise<BackupImport | null> {
  try {
    const raw = await file.text();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    if ("kind" in parsed && (parsed as { kind?: unknown }).kind === "kricv-library") {
      const library = parseLibraryBackup(parsed);
      return library ? { kind: "library", library } : null;
    }

    if ("document" in parsed) {
      const document = normalizeDocument((parsed as { document: unknown }).document);
      return document ? { kind: "document", document } : null;
    }

    const document = normalizeDocument(parsed);
    return document ? { kind: "document", document } : null;
  } catch {
    return null;
  }
}

export async function readJsonFile(file: File): Promise<ResumeDocument | null> {
  const imported = await readBackupFile(file);
  return imported?.kind === "document" ? imported.document : null;
}
