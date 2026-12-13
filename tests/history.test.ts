import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";
import {
  HISTORY_LIMIT,
  pruneAllHistory,
  pruneHistory,
  readHistory,
  recordSnapshot,
} from "@/lib/history";
import type { ResumeDocument } from "@/lib/types";
import { installWindow, uninstallWindow } from "./memory-storage";

const T = Date.parse("2026-01-01T00:00:00.000Z");

function documentNamed(name: string): ResumeDocument {
  return {
    ...DEFAULT_DOCUMENT,
    personal: { ...DEFAULT_DOCUMENT.personal, fullName: name },
  };
}

describe("version history", () => {
  beforeEach(() => {
    installWindow();
  });

  afterEach(() => {
    uninstallWindow();
  });

  test("checkpoints coalesce a burst and skip duplicates", () => {
    recordSnapshot("cv-1", documentNamed("A"), { now: T });
    assert.equal(readHistory("cv-1").length, 1);

    recordSnapshot("cv-1", documentNamed("B"), { now: T + 1_000 });
    assert.equal(readHistory("cv-1").length, 1);

    recordSnapshot("cv-1", documentNamed("B"), { now: T + 30_000 });
    assert.equal(readHistory("cv-1").length, 2);

    recordSnapshot("cv-1", documentNamed("B"), { now: T + 31_000 });
    assert.equal(readHistory("cv-1").length, 2);
  });

  test("force records a checkpoint inside the coalesce window", () => {
    recordSnapshot("cv-1", documentNamed("A"), { now: T });
    recordSnapshot("cv-1", documentNamed("B"), { now: T + 1_000, force: true });
    assert.equal(readHistory("cv-1").length, 2);
  });

  test("photos are omitted from snapshots", () => {
    const withPhoto: ResumeDocument = {
      ...documentNamed("Photo"),
      personal: {
        ...documentNamed("Photo").personal,
        photo: "data:image/png;base64,abcdef",
      },
    };
    recordSnapshot("cv-photo", withPhoto, { now: T });
    assert.equal(readHistory("cv-photo")[0].document.personal.photo, "");
  });

  test("history is capped and can be pruned", () => {
    for (let index = 0; index < HISTORY_LIMIT + 5; index += 1) {
      recordSnapshot("cv-many", documentNamed(`Person ${index}`), {
        now: T + index * 1_000,
        force: true,
      });
    }
    assert.equal(readHistory("cv-many").length, HISTORY_LIMIT);

    const removed = pruneHistory("cv-many", 3);
    assert.equal(removed, HISTORY_LIMIT - 3);
    assert.equal(readHistory("cv-many").length, 3);

    assert.equal(pruneAllHistory(["cv-many"], 0), 3);
    assert.equal(readHistory("cv-many").length, 0);
  });

  test("corrupt history entries are ignored instead of throwing", () => {
    const storage = installWindow();
    storage.setItem("vitae:history:v1:cv-bad", "{not json");
    assert.deepEqual(readHistory("cv-bad"), []);
  });
});
