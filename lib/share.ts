import { normalizeDocument } from "@/lib/storage";
import type { ResumeDocument } from "@/lib/types";
import { sanitizeSlug } from "@/lib/utils";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encodeShareDocument(document: ResumeDocument): Promise<string> {
  const raw = JSON.stringify(document);

  if (typeof CompressionStream !== "undefined") {
    try {
      const compressedStream = new Blob([raw], { type: "application/json" })
        .stream()
        .pipeThrough(new CompressionStream("gzip"));
      const compressed = await new Response(compressedStream).arrayBuffer();
      return `z${bytesToBase64Url(new Uint8Array(compressed))}`;
    } catch {
      // Fall through to the uncompressed format if compression is unavailable.
    }
  }

  return `u${bytesToBase64Url(new TextEncoder().encode(raw))}`;
}

export async function decodeShareDocument(code: string): Promise<ResumeDocument | null> {
  try {
    const kind = code[0];
    const payload = code.slice(1);
    if (!payload) return null;

    let raw: string;
    if (kind === "z") {
      if (typeof DecompressionStream === "undefined") return null;
      const decompressedStream = new Blob([base64UrlToBytes(payload)])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      raw = await new Response(decompressedStream).text();
    } else if (kind === "u") {
      raw = new TextDecoder().decode(base64UrlToBytes(payload));
    } else {
      return null;
    }

    return normalizeDocument(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function getShareCodeFromHash(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return null;
  return new URLSearchParams(hash).get("d");
}

export function buildShareUrl(slug: string, code: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/cv/${sanitizeSlug(slug)}#d=${code}`;
}

export function buildCleanShareUrl(slug: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/cv/${sanitizeSlug(slug)}`;
}

export async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Use the legacy fallback below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}
