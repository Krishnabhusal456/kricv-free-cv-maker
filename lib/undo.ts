import type { ResumeDocument } from "@/lib/types";

export interface UndoState<T> {
  past: T[];
  future: T[];
  lastRecordedAt: number;
}

export const UNDO_LIMIT = 50;
export const UNDO_COALESCE_MS = 800;

export function createUndoState<T>(): UndoState<T> {
  return { past: [], future: [], lastRecordedAt: 0 };
}

/**
 * Push the state from before an edit. Consecutive edits within the coalesce
 * window share one undo step, so typing a sentence is a single undo rather
 * than one step per keystroke. Structural edits pass `force` to start a new
 * step immediately.
 */
export function recordUndo<T>(
  state: UndoState<T>,
  snapshot: T,
  options: { now?: number; force?: boolean; coalesceMs?: number } = {},
): UndoState<T> {
  const now = options.now ?? Date.now();
  const coalesceMs = options.coalesceMs ?? UNDO_COALESCE_MS;

  if (!options.force && state.past.length && now - state.lastRecordedAt < coalesceMs) {
    return { ...state, future: [], lastRecordedAt: now };
  }

  return {
    past: [...state.past, snapshot].slice(-UNDO_LIMIT),
    future: [],
    lastRecordedAt: now,
  };
}

export function undo<T>(
  state: UndoState<T>,
  current: T,
): { state: UndoState<T>; snapshot: T | null } {
  if (!state.past.length) return { state, snapshot: null };
  const snapshot = state.past[state.past.length - 1];
  return {
    state: {
      past: state.past.slice(0, -1),
      future: [current, ...state.future].slice(0, UNDO_LIMIT),
      lastRecordedAt: 0,
    },
    snapshot,
  };
}

export function redo<T>(
  state: UndoState<T>,
  current: T,
): { state: UndoState<T>; snapshot: T | null } {
  if (!state.future.length) return { state, snapshot: null };
  const [snapshot, ...future] = state.future;
  return {
    state: {
      past: [...state.past, current].slice(-UNDO_LIMIT),
      future,
      lastRecordedAt: 0,
    },
    snapshot,
  };
}

function idList(ids: Array<{ id: string }>): string {
  return ids.map((item) => item.id).join("|");
}

/**
 * Adding, removing, or reordering sections, entries, or skills is a discrete
 * action. Typing, dragging a design slider, or nudging a margin is not.
 */
export function documentStructureChanged(
  previous: ResumeDocument,
  next: ResumeDocument,
): boolean {
  if (previous.template !== next.template) return true;
  if (idList(previous.sections) !== idList(next.sections)) return true;

  for (let index = 0; index < previous.sections.length; index += 1) {
    const before = previous.sections[index];
    const after = next.sections[index];
    if (!after || before.kind !== after.kind) return true;
    if (before.visible !== after.visible) return true;

    if ("entries" in before && "entries" in after) {
      if (idList(before.entries) !== idList(after.entries)) return true;
    } else if ("skills" in before && "skills" in after) {
      if (idList(before.skills) !== idList(after.skills)) return true;
    }
  }

  return false;
}
