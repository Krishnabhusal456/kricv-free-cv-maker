import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";
import type { ResumeDocument, ResumeSection } from "@/lib/types";
import {
  createUndoState,
  documentStructureChanged,
  recordUndo,
  redo,
  UNDO_LIMIT,
  undo,
} from "@/lib/undo";

describe("undo and redo", () => {
  test("edits inside the coalesce window share one step", () => {
    let state = createUndoState<number>();
    state = recordUndo(state, 1, { now: 1_000 });
    state = recordUndo(state, 2, { now: 1_200 });
    assert.deepEqual(state.past, [1]);

    // recordUndo receives the document from before each edit. The 2,200 ms
    // call is the first edit after a pause, so it starts a new step at `2`.
    state = recordUndo(state, 2, { now: 2_200 });
    assert.deepEqual(state.past, [1, 2]);

    const first = undo(state, 4);
    assert.equal(first.snapshot, 2);
    assert.deepEqual(first.state.future, [4]);

    const second = undo(first.state, 2);
    assert.equal(second.snapshot, 1);
    assert.deepEqual(second.state.future, [2, 4]);

    const redone = redo(second.state, 1);
    assert.equal(redone.snapshot, 2);
    assert.deepEqual(redone.state.past, [1]);
  });

  test("force starts a new step and the past is capped", () => {
    let state = createUndoState<number>();
    for (let index = 0; index < UNDO_LIMIT + 10; index += 1) {
      state = recordUndo(state, index, { now: index * 100, force: true });
    }
    assert.equal(state.past.length, UNDO_LIMIT);
    assert.equal(state.past[0], 10);
  });

  test("undo and redo with an empty stack are no-ops", () => {
    const state = createUndoState<number>();
    assert.deepEqual(undo(state, 1), { state, snapshot: null });
    assert.deepEqual(redo(state, 1), { state, snapshot: null });
  });

  test("new edits clear the redo stack", () => {
    let state = createUndoState<number>();
    state = recordUndo(state, 1, { now: 0, force: true });
    const undone = undo(state, 2);
    assert.equal(undone.state.future.length, 1);

    const edited = recordUndo(undone.state, 1, { now: 10_000 });
    assert.equal(edited.future.length, 0);
  });
});

describe("structural change detection", () => {
  const base = DEFAULT_DOCUMENT;
  const otherTemplate = base.template === "modern" ? "classic" : "modern";

  test("typing and design tweaks are not structural", () => {
    assert.equal(
      documentStructureChanged(base, {
        ...base,
        personal: { ...base.personal, fullName: "A different name" },
      }),
      false,
    );
    assert.equal(
      documentStructureChanged(base, {
        ...base,
        design: { ...base.design, accentColor: "#123456" },
      }),
      false,
    );
  });

  test("template, visibility, reorder, and section changes are structural", () => {
    assert.equal(documentStructureChanged(base, { ...base, template: otherTemplate }), true);

    const first = base.sections[0];
    assert.ok(first);
    assert.equal(
      documentStructureChanged(base, {
        ...base,
        sections: base.sections.map((section, index) =>
          index === 0 ? { ...section, visible: !section.visible } : section,
        ),
      }),
      true,
    );

    if (base.sections.length >= 2) {
      const reordered = base.sections.slice();
      [reordered[0], reordered[1]] = [reordered[1], reordered[0]];
      assert.equal(documentStructureChanged(base, { ...base, sections: reordered }), true);
    }

    const extra: ResumeSection = {
      id: "section-extra",
      kind: "custom",
      title: "Extra",
      visible: true,
      content: "",
    };
    assert.equal(
      documentStructureChanged(base, { ...base, sections: [...base.sections, extra] }),
      true,
    );
  });

  test("entry and skill reordering is structural", () => {
    const entrySection = base.sections.find((section) => "entries" in section);
    if (entrySection && "entries" in entrySection && entrySection.entries.length >= 2) {
      const entries = entrySection.entries.slice();
      [entries[0], entries[1]] = [entries[1], entries[0]];
      const next: ResumeDocument = {
        ...base,
        sections: base.sections.map((section) =>
          section.id === entrySection.id ? { ...entrySection, entries } : section,
        ),
      };
      assert.equal(documentStructureChanged(base, next), true);
    }

    const skillSection = base.sections.find((section) => "skills" in section);
    if (skillSection && "skills" in skillSection && skillSection.skills.length >= 2) {
      const skills = skillSection.skills.slice();
      [skills[0], skills[1]] = [skills[1], skills[0]];
      const next: ResumeDocument = {
        ...base,
        sections: base.sections.map((section) =>
          section.id === skillSection.id ? { ...skillSection, skills } : section,
        ),
      };
      assert.equal(documentStructureChanged(base, next), true);
    }
  });
});
