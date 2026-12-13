import { normalizeDocument } from "@/lib/storage";
import type { ResumeDocument } from "@/lib/types";
import { uid } from "@/lib/utils";

export interface HistoryEntry {
  id: string;
  savedAt: string;
  document: ResumeDocument;
}

const HISTORY_PREFIX = "vitae:history:v1:";
const MAX_ENTRIES = 15;
const CLOSE_TOGETHER_MS = 25_000;

function keyFor(recordId: string): string {
  return `${HISTORY_PREFIX}${recordId}`;
}

/** Photos make snapshots heavy, so history keeps everything else. */
function withoutPhoto(document: ResumeDocument): ResumeDocument {
  if (!document.personal.photo) return document;
  return { ...document, personal: { ...document.personal, photo: "" } };
}

export function readHistory(recordId: string): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(keyFor(recordId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): HistoryEntry[] => {
      if (typeof item !== "object" || item === null) return [];
      const record = item as Record<string, unknown>;
      const document = normalizeDocument(record.document);
      if (!document) return [];
      return [
        {
          id: typeof record.id === "string" ? record.id : uid("history"),
          savedAt:
            typeof record.savedAt === "string" ? record.savedAt : new Date().toISOString(),
          document,
        },
      ];
    });
  } catch {
    return [];
  }
}

function writeHistory(recordId: string, entries: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(recordId), JSON.stringify(entries));
  } catch {
    // A full quota should never block editing. Drop the oldest half and retry once.
    try {
      window.localStorage.setItem(
        keyFor(recordId),
        JSON.stringify(entries.slice(0, Math.max(1, Math.floor(entries.length / 2)))),
      );
    } catch {
      // Give up quietly.
    }
  }
}

export function recordSnapshot(
  recordId: string,
  document: ResumeDocument,
  options: { force?: boolean; now?: number } = {},
): void {
  if (typeof window === "undefined" || !recordId) return;
  const snapshot = withoutPhoto(document);
  const serialized = JSON.stringify(snapshot);
  const entries = readHistory(recordId);
  const latest = entries[0];

  if (latest && JSON.stringify(latest.document) === serialized) return;

  const now = options.now ?? Date.now();
  const latestTime = latest ? new Date(latest.savedAt).getTime() : 0;

  // Keep the first checkpoint of a burst of edits. Overwriting it on every
  // autosave would make the newest entry identical to the current document,
  // which defeats the point of being able to restore an earlier state.
  if (latest && !options.force && now - latestTime < CLOSE_TOGETHER_MS) return;

  const next: HistoryEntry[] = [
    { id: uid("history"), savedAt: new Date(now).toISOString(), document: snapshot },
    ...entries,
  ];

  writeHistory(recordId, next.slice(0, MAX_ENTRIES));
}

/** Keep only the newest `keep` checkpoints and report how many were removed. */
export function pruneHistory(recordId: string, keep = 5): number {
  const entries = readHistory(recordId);
  const limit = Math.max(0, Math.floor(keep));
  if (entries.length <= limit) return 0;
  writeHistory(recordId, entries.slice(0, limit));
  return entries.length - limit;
}

export function pruneAllHistory(recordIds: string[], keep = 5): number {
  return recordIds.reduce((removed, recordId) => removed + pruneHistory(recordId, keep), 0);
}

export function deleteHistoryEntry(recordId: string, entryId: string): HistoryEntry[] {
  const next = readHistory(recordId).filter((entry) => entry.id !== entryId);
  writeHistory(recordId, next);
  return next;
}

export function clearHistory(recordId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(keyFor(recordId));
  } catch {
    // Ignore storage errors.
  }
}

export const HISTORY_LIMIT = MAX_ENTRIES;
