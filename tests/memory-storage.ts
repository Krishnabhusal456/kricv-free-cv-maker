export class MemoryStorage implements Storage {
  private values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value));
  }
}

interface WindowStub {
  window?: { localStorage: Storage; sessionStorage: Storage };
}

export function installWindow(
  storage: Storage = new MemoryStorage(),
  sessionStorage: Storage = new MemoryStorage(),
): Storage {
  (globalThis as unknown as WindowStub).window = { localStorage: storage, sessionStorage };
  return storage;
}

export function uninstallWindow(): void {
  delete (globalThis as unknown as WindowStub).window;
}
