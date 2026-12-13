import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";
import {
  createLibraryBackup,
  createRecord,
  LIBRARY_KEY,
  loadLibraryWithStatus,
  normalizeDocument,
  parseLibraryBackup,
  saveLibraryResult,
  STORAGE_KEY,
} from "@/lib/storage";
import type { ResumeLibrary } from "@/lib/types";
import { installWindow, MemoryStorage, uninstallWindow } from "./memory-storage";

class QuotaStorage extends MemoryStorage {
  override setItem(_key: string, _value: string): void {
    throw new DOMException("Storage is full", "QuotaExceededError");
  }
}

function sampleLibrary(): ResumeLibrary {
  const record = createRecord(DEFAULT_DOCUMENT, "Test CV");
  return { activeId: record.id, records: [record] };
}

describe("storage normalization and persistence", () => {
  let storage: Storage;

  beforeEach(() => {
    storage = installWindow();
  });

  afterEach(() => {
    uninstallWindow();
  });

  test("normalizeDocument rejects malformed data and falls back safely", () => {
    assert.equal(normalizeDocument(null), null);
    assert.equal(normalizeDocument({ personal: {} }), null);

    const normalized = normalizeDocument({
      ...DEFAULT_DOCUMENT,
      template: "not-a-template",
      design: { ...DEFAULT_DOCUMENT.design, fontSize: 999 },
    });
    assert.ok(normalized);
    assert.equal(normalized.template, "modern");
    assert.equal(normalized.design.fontSize, 19);
  });

  test("saveLibraryResult writes the library and the compatibility document", () => {
    const library = sampleLibrary();
    const result = saveLibraryResult(library);

    assert.equal(result.ok, true);
    assert.ok(storage.getItem(LIBRARY_KEY));
    assert.ok(storage.getItem(STORAGE_KEY));

    const reloaded = loadLibraryWithStatus();
    assert.equal(reloaded.source, "library");
    assert.equal(reloaded.library.records.length, 1);
  });

  test("quota failures are reported as quota, not a generic error", () => {
    storage = installWindow(new QuotaStorage());
    const result = saveLibraryResult(sampleLibrary());

    assert.equal(result.ok, false);
    assert.equal(result.reason, "quota");
  });

  test("corrupt library JSON is preserved before falling back", () => {
    const raw = "{this is not valid json";
    storage.setItem(LIBRARY_KEY, raw);

    const result = loadLibraryWithStatus();
    assert.equal(result.recovered, true);
    assert.equal(result.source, "sample");
    assert.ok(result.corruptBackupKey);
    assert.equal(storage.getItem(result.corruptBackupKey as string), raw);
    assert.ok(result.library.records.length >= 1);
  });

  test("the legacy single-document key is still migrated", () => {
    storage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DOCUMENT));

    const result = loadLibraryWithStatus();
    assert.equal(result.source, "legacy");
    assert.equal(result.recovered, false);
    assert.equal(result.library.records.length, 1);
  });

  test("library backups round-trip through JSON", () => {
    const library = sampleLibrary();
    library.records.push(createRecord(DEFAULT_DOCUMENT, "Second CV"));
    const backup = createLibraryBackup(library);
    const parsed = parseLibraryBackup(JSON.parse(JSON.stringify(backup)));

    assert.ok(parsed);
    assert.equal(parsed.records.length, 2);
    assert.equal(parsed.records[0].document.personal.fullName, library.records[0].document.personal.fullName);
  });
});
