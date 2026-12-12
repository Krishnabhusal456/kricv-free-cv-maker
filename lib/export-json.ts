import { normalizeDocument } from "@/lib/storage";
import type { ResumeDocument } from "@/lib/types";
import { downloadBlob, filenameFor } from "@/lib/utils";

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

export async function readJsonFile(file: File): Promise<ResumeDocument | null> {
  try {
    const raw = await file.text();
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "document" in parsed) {
      return normalizeDocument((parsed as { document: unknown }).document);
    }
    return normalizeDocument(parsed);
  } catch {
    return null;
  }
}
