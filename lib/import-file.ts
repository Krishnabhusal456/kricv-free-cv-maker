"use client";

import {
  markdownToImportLines,
  type ImportTextLine,
  type ResumeImportFileKind,
} from "@/lib/import-resume";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_PDF_PAGES = 40;

export type ResumeImportErrorCode =
  | "unsupported"
  | "too-large"
  | "password"
  | "empty"
  | "read-failed";

export class ResumeImportError extends Error {
  code: ResumeImportErrorCode;

  constructor(code: ResumeImportErrorCode, message: string) {
    super(message);
    this.name = "ResumeImportError";
    this.code = code;
  }
}

export interface ExtractedResumeFile {
  kind: ResumeImportFileKind;
  fileName: string;
  lines: ImportTextLine[];
  text: string;
  pages?: number;
  truncated: boolean;
}

export const RESUME_IMPORT_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const RESUME_IMPORT_MAX_BYTES = MAX_FILE_BYTES;

export function detectResumeFileKind(file: File): ResumeImportFileKind | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (
    name.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "docx";
  }
  return null;
}

export function resumeFileProblem(file: File): string | null {
  if (detectResumeFileKind(file)) {
    if (file.size > MAX_FILE_BYTES) {
      return "That file is larger than 20 MB. Try exporting a smaller PDF or the original Word file.";
    }
    return null;
  }
  if (/\.doc$/i.test(file.name)) {
    return "Legacy .doc files aren’t supported. Open the file in Word and save it as .docx or PDF first.";
  }
  return "Choose a PDF or Word .docx file.";
}

interface PdfTextNode {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

function isPdfTextItem(value: unknown): value is {
  str: string;
  transform: number[];
  width: number;
  height: number;
  hasEOL?: boolean;
} {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.str === "string" &&
    Array.isArray(record.transform) &&
    typeof record.width === "number" &&
    typeof record.height === "number"
  );
}

function joinPdfLine(nodes: PdfTextNode[], pageWidth: number): string {
  const columnGap = Math.max(36, pageWidth * 0.08);
  let text = "";
  let previous: PdfTextNode | null = null;

  for (const node of nodes) {
    if (!text.trim()) {
      text = node.text;
      previous = node;
      continue;
    }
    if (!previous) {
      text += node.text;
      previous = node;
      continue;
    }

    const gap = node.x - (previous.x + previous.width);
    const fontSize = Math.max(1, Math.min(previous.height, node.height));
    if (gap > columnGap) {
      text = `${text.replace(/\s+$/, "")}  |  ${node.text.replace(/^\s+/, "")}`;
    } else if (gap > Math.max(0.8, fontSize * 0.16)) {
      if (!/\s$/.test(text) && !/^\s/.test(node.text)) text += " ";
      text += node.text;
    } else {
      text += node.text;
    }
    previous = node;
  }

  return text.replace(/[ \t]+/g, " ").trim();
}

function pdfItemsToLines(
  items: unknown[],
  pageWidth: number,
): ImportTextLine[] {
  const nodes: PdfTextNode[] = [];
  for (const item of items) {
    if (!isPdfTextItem(item)) continue;
    const text = item.str.replace(/\u00a0/g, " ");
    if (!text.trim()) continue;
    const x = Number(item.transform[4]);
    const y = Number(item.transform[5]);
    const height = Math.abs(Number(item.transform[3])) || Math.abs(item.height) || 10;
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    nodes.push({
      text,
      x,
      y,
      width: Math.max(0, item.width),
      height: Math.max(1, height),
    });
  }

  if (!nodes.length) return [];
  nodes.sort((a, b) => b.y - a.y || a.x - b.x);

  const rows: Array<{ y: number; height: number; nodes: PdfTextNode[] }> = [];
  for (const node of nodes) {
    const row = rows[rows.length - 1];
    const tolerance = Math.max(1.6, Math.min(node.height, row?.height ?? node.height) * 0.45);
    if (row && Math.abs(row.y - node.y) <= tolerance) {
      row.nodes.push(node);
    } else {
      rows.push({ y: node.y, height: node.height, nodes: [node] });
    }
  }

  const lines: ImportTextLine[] = [];
  for (const row of rows) {
    row.nodes.sort((a, b) => a.x - b.x);
    const text = joinPdfLine(row.nodes, pageWidth);
    if (text) lines.push({ text });
  }
  return lines;
}

function mapPdfError(error: unknown): ResumeImportError {
  if (error instanceof ResumeImportError) return error;
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String((error as { name: unknown }).name)
      : "";
  const message = error instanceof Error ? error.message : "";
  if (name === "PasswordException" || /password/i.test(message)) {
    return new ResumeImportError(
      "password",
      "This PDF is password-protected. Remove the password, then try again.",
    );
  }
  return new ResumeImportError(
    "read-failed",
    "Could not read that PDF. It may be damaged or use an unsupported format.",
  );
}

async function extractPdf(file: File): Promise<ExtractedResumeFile> {
  const pdfjs = await import("pdfjs-dist");
  // Turbopack emits a classic worker bootstrap that loads its chunks with
  // importScripts. Creating it with { type: "module" } makes the worker throw
  // during startup, and PDF.js then waits forever on task.promise.
  const worker = new Worker(new URL("./pdf-worker.ts", import.meta.url));
  const workerFailure = new Promise<never>((_, reject) => {
    worker.addEventListener("error", () => {
      reject(
        new ResumeImportError(
          "read-failed",
          "The PDF reader could not start. Reload the page and try again.",
        ),
      );
    });
  });
  const previousPort = pdfjs.GlobalWorkerOptions.workerPort;
  pdfjs.GlobalWorkerOptions.workerPort = worker;

  let pdf: PDFDocumentProxy | null = null;
  let task: PDFDocumentLoadingTask | null = null;
  let timeout = 0;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    task = pdfjs.getDocument({
      data,
      useSystemFonts: true,
    });
    pdf = await Promise.race([
      task.promise,
      workerFailure,
      new Promise<never>((_, reject) => {
        timeout = window.setTimeout(
          () =>
            reject(
              new ResumeImportError(
                "read-failed",
                "Reading this PDF took too long. Reload the page and try again.",
              ),
            ),
          20000,
        );
      }),
    ]);

    const pageCount = pdf.numPages;
    const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES);
    const lines: ImportTextLine[] = [];

    for (let pageNumber = 1; pageNumber <= pagesToRead; pageNumber += 1) {
      try {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1 });
        const content = await page.getTextContent();
        lines.push(...pdfItemsToLines(content.items, viewport.width));
        page.cleanup();
      } catch {
        // Skip an unreadable page rather than failing the whole import.
      }
    }

    if (!lines.some((line) => line.text.trim())) {
      throw new ResumeImportError(
        "empty",
        "No selectable text was found. This PDF may be a scan or image-only. Try the original Word file or a text-based PDF.",
      );
    }

    return {
      kind: "pdf",
      fileName: file.name,
      lines,
      text: lines.map((line) => line.text).join("\n"),
      pages: pageCount,
      truncated: pageCount > pagesToRead,
    };
  } catch (error) {
    throw mapPdfError(error);
  } finally {
    if (timeout) window.clearTimeout(timeout);
    // Destroy the loading task while its worker is still alive. Doing this
    // after terminate() leaves destroy() waiting forever for a reply.
    if (task) {
      try {
        await task.destroy();
      } catch {
        // The document is already unusable; there is nothing else to release.
      }
    } else if (pdf) {
      try {
        await pdf.cleanup();
      } catch {
        // Nothing else to release.
      }
    }
    pdfjs.GlobalWorkerOptions.workerPort = previousPort;
    worker.terminate();
  }
}

interface MammothResult {
  value: string;
  messages: Array<{ type: string; message: string }>;
}

interface MammothBrowserModule {
  convertToMarkdown(
    input: { arrayBuffer: ArrayBuffer },
    options?: { styleMap?: string[]; includeDefaultStyleMap?: boolean },
  ): Promise<MammothResult>;
}

async function extractDocx(file: File): Promise<ExtractedResumeFile> {
  const mammoth = (await import("mammoth")) as unknown as MammothBrowserModule;
  let markdown = "";
  try {
    const result = await mammoth.convertToMarkdown(
      { arrayBuffer: await file.arrayBuffer() },
      {
        includeDefaultStyleMap: true,
        styleMap: [
          "p[style-name='Name'] => h1:fresh",
          "p[style-name='Headline'] => p:fresh",
          "p[style-name='Section Heading'] => h2:fresh",
        ],
      },
    );
    markdown = result.value ?? "";
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/password|encrypt/i.test(message)) {
      throw new ResumeImportError(
        "password",
        "This Word file is password-protected. Remove the password, then try again.",
      );
    }
    throw new ResumeImportError(
      "read-failed",
      "Could not read that Word file. It may be damaged or saved in an older .doc format.",
    );
  }

  const lines = markdownToImportLines(markdown);
  if (!lines.some((line) => line.text.trim())) {
    throw new ResumeImportError(
      "empty",
      "No readable text was found in that Word file. If the resume is inside text boxes or images, try exporting it as a PDF instead.",
    );
  }

  return {
    kind: "docx",
    fileName: file.name,
    lines,
    text: markdown,
    truncated: false,
  };
}

/**
 * Reads a PDF or DOCX in the browser. PDF.js handles PDF text extraction and
 * mammoth turns DOCX paragraphs and lists into Markdown with heading hints.
 * Both libraries are loaded on demand, after the user picks a file.
 */
export async function extractResumeFile(file: File): Promise<ExtractedResumeFile> {
  const problem = resumeFileProblem(file);
  if (problem) {
    const code: ResumeImportErrorCode = detectResumeFileKind(file)
      ? "too-large"
      : "unsupported";
    throw new ResumeImportError(code, problem);
  }

  const kind = detectResumeFileKind(file);
  if (kind === "pdf") return extractPdf(file);
  if (kind === "docx") return extractDocx(file);

  throw new ResumeImportError("unsupported", "Choose a PDF or Word .docx file.");
}
