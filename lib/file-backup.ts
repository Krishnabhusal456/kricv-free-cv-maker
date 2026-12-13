import { createLibraryBackup } from "@/lib/storage";
import type { ResumeLibrary } from "@/lib/types";

const DB_NAME = "kricv-file-backup";
const DB_VERSION = 1;
const STORE_NAME = "handles";
const HANDLE_KEY = "library";

type FilePermissionMode = "read" | "readwrite";
type FilePermissionState = "granted" | "denied" | "prompt";

interface PermissionCapableFileHandle extends FileSystemFileHandle {
  queryPermission?(descriptor?: { mode: FilePermissionMode }): Promise<FilePermissionState>;
  requestPermission?(descriptor?: { mode: FilePermissionMode }): Promise<FilePermissionState>;
}

interface FilePickerAcceptType {
  description?: string;
  accept: Record<string, string[]>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
}

type ShowSaveFilePicker = (options?: SaveFilePickerOptions) => Promise<FileSystemFileHandle>;

declare global {
  interface Window {
    showSaveFilePicker?: ShowSaveFilePicker;
  }
}

export type FileBackupError =
  | "unsupported"
  | "unconfigured"
  | "cancelled"
  | "permission"
  | "unknown";

export interface FileBackupPickResult {
  ok: boolean;
  fileName?: string;
  reason?: FileBackupError;
  message?: string;
}

export interface FileBackupWriteResult {
  ok: boolean;
  reason?: FileBackupError;
  message?: string;
}

export interface StoredFileBackup {
  handle: FileSystemFileHandle;
  fileName: string;
  permission: FilePermissionState | "unknown";
}

let databasePromise: Promise<IDBDatabase | null> | null = null;
let cachedHandle: FileSystemFileHandle | null | undefined;

function openDatabase(): Promise<IDBDatabase | null> {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve(null);
      return;
    }
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return databasePromise;
}

async function readStoredHandle(): Promise<FileSystemFileHandle | null> {
  const database = await openDatabase();
  if (!database) return null;
  return new Promise((resolve) => {
    try {
      const request = database
        .transaction(STORE_NAME, "readonly")
        .objectStore(STORE_NAME)
        .get(HANDLE_KEY);
      request.onsuccess = () => {
        const value = request.result as FileSystemFileHandle | undefined;
        resolve(value && typeof value.createWritable === "function" ? value : null);
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function storeHandle(handle: FileSystemFileHandle): Promise<void> {
  const database = await openDatabase();
  if (!database) return;
  await new Promise<void>((resolve) => {
    try {
      const request = database
        .transaction(STORE_NAME, "readwrite")
        .objectStore(STORE_NAME)
        .put(handle, HANDLE_KEY);
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function removeStoredHandle(): Promise<void> {
  const database = await openDatabase();
  if (!database) return;
  await new Promise<void>((resolve) => {
    try {
      const request = database
        .transaction(STORE_NAME, "readwrite")
        .objectStore(STORE_NAME)
        .delete(HANDLE_KEY);
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function getStoredHandle(): Promise<FileSystemFileHandle | null> {
  if (cachedHandle !== undefined) return cachedHandle;
  cachedHandle = await readStoredHandle();
  return cachedHandle;
}

export function isFileBackupSupported(): boolean {
  return typeof window !== "undefined" && typeof window.showSaveFilePicker === "function";
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

function isPermissionError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("name" in error)) return false;
  const name = (error as { name?: unknown }).name;
  return name === "NotAllowedError" || name === "SecurityError";
}

async function queryPermission(
  handle: FileSystemFileHandle,
): Promise<FilePermissionState | "unknown"> {
  const capable = handle as PermissionCapableFileHandle;
  if (typeof capable.queryPermission !== "function") return "unknown";
  try {
    return await capable.queryPermission({ mode: "readwrite" });
  } catch {
    return "unknown";
  }
}

export async function requestWritePermission(handle: FileSystemFileHandle): Promise<boolean> {
  const capable = handle as PermissionCapableFileHandle;
  try {
    if (typeof capable.queryPermission === "function") {
      const state = await capable.queryPermission({ mode: "readwrite" });
      if (state === "granted") return true;
    }
    if (typeof capable.requestPermission === "function") {
      const state = await capable.requestPermission({ mode: "readwrite" });
      return state === "granted";
    }
    return true;
  } catch {
    return false;
  }
}

export async function getStoredFileBackup(): Promise<StoredFileBackup | null> {
  const handle = await getStoredHandle();
  if (!handle) return null;
  return {
    handle,
    fileName: handle.name,
    permission: await queryPermission(handle),
  };
}

export async function chooseBackupFile(): Promise<FileBackupPickResult> {
  if (!isFileBackupSupported() || !window.showSaveFilePicker) {
    return { ok: false, reason: "unsupported" };
  }

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: "kricv-backups.json",
      types: [
        {
          description: "KriCV JSON backup",
          accept: { "application/json": [".json"] },
        },
      ],
      excludeAcceptAllOption: false,
    });
    cachedHandle = handle;
    await storeHandle(handle);
    return { ok: true, fileName: handle.name };
  } catch (error) {
    if (isAbortError(error)) return { ok: false, reason: "cancelled" };
    return {
      ok: false,
      reason: "unknown",
      message: error instanceof Error ? error.message : undefined,
    };
  }
}

export async function writeLibraryBackupFile(
  library: ResumeLibrary,
  options: { handle?: FileSystemFileHandle; requestPermission?: boolean } = {},
): Promise<FileBackupWriteResult> {
  if (typeof window === "undefined") return { ok: false, reason: "unsupported" };
  const handle = options.handle ?? (await getStoredHandle());
  if (!handle) return { ok: false, reason: "unconfigured" };

  const permission = await queryPermission(handle);
  if (permission === "denied") return { ok: false, reason: "permission" };
  if (permission === "prompt") {
    if (!options.requestPermission) return { ok: false, reason: "permission" };
    const granted = await requestWritePermission(handle);
    if (!granted) return { ok: false, reason: "permission" };
  }

  try {
    const writable = await handle.createWritable();
    const payload = createLibraryBackup(library);
    await writable.write(JSON.stringify(payload, null, 2));
    await writable.close();
    return { ok: true };
  } catch (error) {
    if (isAbortError(error)) return { ok: false, reason: "cancelled" };
    if (isPermissionError(error)) return { ok: false, reason: "permission" };
    return {
      ok: false,
      reason: "unknown",
      message: error instanceof Error ? error.message : undefined,
    };
  }
}

export async function disableFileBackup(): Promise<void> {
  cachedHandle = null;
  await removeStoredHandle();
}
