export const BACKUP_META_KEY = "kricv:backup-meta:v1";

const DAY_MS = 86_400_000;

export const BACKUP_FIRST_NUDGE_DAYS = 7;
export const BACKUP_STALE_DAYS = 14;
export const BACKUP_DISMISS_DAYS = 3;

export interface BackupMeta {
  version: 1;
  installedAt: string;
  lastBackupAt: string | null;
  lastNudgeDismissedAt: string | null;
  autoBackupEnabled: boolean;
  autoBackupFileName: string | null;
}

function validIso(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

export function defaultBackupMeta(now = new Date()): BackupMeta {
  return {
    version: 1,
    installedAt: now.toISOString(),
    lastBackupAt: null,
    lastNudgeDismissedAt: null,
    autoBackupEnabled: false,
    autoBackupFileName: null,
  };
}

export function normalizeBackupMeta(value: unknown, now = new Date()): BackupMeta {
  const fallback = defaultBackupMeta(now);
  if (typeof value !== "object" || value === null || Array.isArray(value)) return fallback;
  const record = value as Record<string, unknown>;
  const fileName =
    typeof record.autoBackupFileName === "string" && record.autoBackupFileName.trim()
      ? record.autoBackupFileName.trim()
      : null;

  return {
    version: 1,
    installedAt: validIso(record.installedAt) ?? fallback.installedAt,
    lastBackupAt: validIso(record.lastBackupAt),
    lastNudgeDismissedAt: validIso(record.lastNudgeDismissedAt),
    autoBackupEnabled: fileName !== null && record.autoBackupEnabled === true,
    autoBackupFileName: fileName,
  };
}

export function loadBackupMeta(now = new Date()): BackupMeta {
  if (typeof window === "undefined") return defaultBackupMeta(now);
  try {
    const raw = window.localStorage.getItem(BACKUP_META_KEY);
    if (!raw) {
      const fresh = defaultBackupMeta(now);
      saveBackupMeta(fresh);
      return fresh;
    }
    return normalizeBackupMeta(JSON.parse(raw), now);
  } catch {
    return defaultBackupMeta(now);
  }
}

export function saveBackupMeta(meta: BackupMeta): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(BACKUP_META_KEY, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}

export function markBackupCompleted(meta: BackupMeta, now = new Date()): BackupMeta {
  return {
    ...meta,
    lastBackupAt: now.toISOString(),
    lastNudgeDismissedAt: null,
  };
}

export function markNudgeDismissed(meta: BackupMeta, now = new Date()): BackupMeta {
  return { ...meta, lastNudgeDismissedAt: now.toISOString() };
}

/**
 * A quiet reminder, not a modal. Users with no backup at all get one after a
 * week; anyone with an old backup gets one after two weeks. "Not now" hides
 * the reminder for three days.
 */
export function backupNudgeDue(meta: BackupMeta, now = Date.now()): boolean {
  const dismissedAt = meta.lastNudgeDismissedAt ? Date.parse(meta.lastNudgeDismissedAt) : NaN;
  if (Number.isFinite(dismissedAt) && now - dismissedAt < BACKUP_DISMISS_DAYS * DAY_MS) {
    return false;
  }

  const reference = meta.lastBackupAt ?? meta.installedAt;
  const referenceTime = Date.parse(reference);
  if (!Number.isFinite(referenceTime)) return false;

  const threshold = meta.lastBackupAt
    ? BACKUP_STALE_DAYS * DAY_MS
    : BACKUP_FIRST_NUDGE_DAYS * DAY_MS;
  return now - referenceTime >= threshold;
}

export function formatStorageSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1_048_576) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1_048_576).toFixed(bytes < 10_485_760 ? 1 : 0)} MB`;
}
