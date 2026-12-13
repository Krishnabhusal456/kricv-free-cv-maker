import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  backupNudgeDue,
  defaultBackupMeta,
  formatStorageSize,
  markBackupCompleted,
  markNudgeDismissed,
  normalizeBackupMeta,
} from "@/lib/backup";

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-13T12:00:00.000Z");

describe("backup reminders", () => {
  test("a first backup is suggested after a week", () => {
    const young = defaultBackupMeta(new Date(NOW - 6 * DAY));
    const old = defaultBackupMeta(new Date(NOW - 8 * DAY));

    assert.equal(backupNudgeDue(young, NOW), false);
    assert.equal(backupNudgeDue(old, NOW), true);
  });

  test("stale backups are suggested after two weeks", () => {
    const meta = defaultBackupMeta(new Date(NOW - 30 * DAY));
    const recent = markBackupCompleted(meta, new Date(NOW - 13 * DAY));
    const stale = markBackupCompleted(meta, new Date(NOW - 15 * DAY));

    assert.equal(backupNudgeDue(recent, NOW), false);
    assert.equal(backupNudgeDue(stale, NOW), true);
  });

  test("Not now hides the reminder for three days", () => {
    const due = markBackupCompleted(
      defaultBackupMeta(new Date(NOW - 30 * DAY)),
      new Date(NOW - 20 * DAY),
    );

    assert.equal(backupNudgeDue(markNudgeDismissed(due, new Date(NOW - 2 * DAY)), NOW), false);
    assert.equal(backupNudgeDue(markNudgeDismissed(due, new Date(NOW - 4 * DAY)), NOW), true);
  });

  test("a completed backup clears the dismissal", () => {
    const meta = markNudgeDismissed(defaultBackupMeta(new Date(NOW - 30 * DAY)), new Date(NOW));
    const completed = markBackupCompleted(meta, new Date(NOW));
    assert.equal(completed.lastNudgeDismissedAt, null);
    assert.equal(completed.lastBackupAt, new Date(NOW).toISOString());
  });

  test("metadata is normalized and invalid data falls back", () => {
    const normalized = normalizeBackupMeta({
      installedAt: "not-a-date",
      lastBackupAt: new Date(NOW - DAY).toISOString(),
      autoBackupEnabled: true,
      autoBackupFileName: "  backups.json  ",
    });
    assert.equal(normalized.lastBackupAt, new Date(NOW - DAY).toISOString());
    assert.equal(normalized.autoBackupFileName, "backups.json");
    assert.equal(normalized.autoBackupEnabled, true);

    const disabled = normalizeBackupMeta({ autoBackupEnabled: true });
    assert.equal(disabled.autoBackupEnabled, false);
    assert.equal(disabled.autoBackupFileName, null);
  });

  test("storage sizes use readable units", () => {
    assert.equal(formatStorageSize(0), "0 KB");
    assert.equal(formatStorageSize(2_048), "2 KB");
    assert.equal(formatStorageSize(5 * 1_048_576), "5.0 MB");
    assert.equal(formatStorageSize(40 * 1_048_576), "40 MB");
  });
});
