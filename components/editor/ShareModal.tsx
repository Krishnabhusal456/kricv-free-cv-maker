"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  EyeOff,
  Link2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TEMPLATE_MAP } from "@/lib/constants";
import { buildShareUrl, copyText, encodeShareDocument } from "@/lib/share";
import { publishDocument } from "@/lib/storage";
import type { ResumeDocument } from "@/lib/types";
import { cn, getInitials, sanitizeSlug } from "@/lib/utils";

export function ShareModal({
  open,
  onClose,
  document,
  onSlugChange,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  document: ResumeDocument;
  onSlugChange: (slug: string) => void;
  onNotify: (message: string, tone?: "success" | "error") => void;
}) {
  const [slug, setSlug] = useState("");
  const [origin, setOrigin] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"copy" | "preview" | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!open) return;
    const fromName = sanitizeSlug(document.personal.fullName || "my-resume");
    const saved = document.meta.slug;
    const suggested =
      saved && saved !== "my-resume" && !(saved === "alex-morgan" && document.personal.fullName !== "Alex Morgan")
        ? saved
        : fromName;
    setSlug(suggested);
    setLink(null);
    setError(null);
    setCopied(false);
    setBusy(null);
    // Intentionally only reset when the dialog opens, not on every edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cleanSlug = sanitizeSlug(slug);

  const generateAndPublish = async (mode: "copy" | "preview") => {
    setBusy(mode);
    setError(null);
    setCopied(false);

    // Open a blank tab while we still have a direct user gesture. The CV payload is
    // encoded asynchronously, so opening only after encoding can trigger popup blocking.
    const previewWindow = mode === "preview" ? window.open("about:blank", "_blank") : null;

    try {
      const safeSlug = sanitizeSlug(slug);
      const code = await encodeShareDocument(document);
      const savedLocally = publishDocument(safeSlug, document);
      onSlugChange(safeSlug);
      const url = buildShareUrl(safeSlug, code);
      setLink(url);

      if (!savedLocally) {
        setError(
          "Your browser blocked local storage. The portable link below still contains your resume.",
        );
      }

      if (mode === "preview") {
        if (previewWindow) {
          previewWindow.location.replace(url);
        } else {
          setError("Your browser blocked the preview tab. Use the copy button to open the link.");
        }
        return;
      }

      const didCopy = await copyText(url);
      if (didCopy) {
        setCopied(true);
        onNotify("Snapshot link copied to clipboard");
      } else {
        setError("Your link is ready below. Select it and copy manually.");
      }
    } catch {
      previewWindow?.close();
      onNotify("Could not create a snapshot link. Please try again.", "error");
    } finally {
      setBusy(null);
    }
  };

  const copyExistingLink = async () => {
    if (!link) return;
    const didCopy = await copyText(link);
    if (didCopy) {
      setCopied(true);
      onNotify("Snapshot link copied to clipboard");
    } else {
      setError("Copying was blocked. Select and copy the link manually.");
    }
  };

  const template = TEMPLATE_MAP[document.template];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share a local snapshot"
      description="Create a read-only copy without uploading your CV."
      icon={<Link2 className="size-[18px]" strokeWidth={1.8} />}
      className="sm:max-w-xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} className="mr-auto hidden sm:inline-flex">
            Cancel
          </Button>
          <Button
            variant="secondary"
            onClick={() => void generateAndPublish("preview")}
            disabled={busy !== null}
          >
            {busy === "preview" ? (
              <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
            ) : (
              <ExternalLink className="size-3.5" strokeWidth={1.9} />
            )}
            Open preview
          </Button>
          <Button
            variant="primary"
            onClick={() => void generateAndPublish("copy")}
            disabled={busy !== null}
            className="min-w-[8.7rem]"
          >
            {busy === "copy" ? (
              <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
            ) : copied ? (
              <Check className="size-3.5" strokeWidth={2.2} />
            ) : (
              <Copy className="size-3.5" strokeWidth={1.9} />
            )}
            {busy === "copy" ? "Creating…" : copied ? "Copy again" : "Copy link"}
          </Button>
        </>
      }
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rust-soft text-[12px] font-semibold text-rust">
            {getInitials(document.personal.fullName || "CV")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-ink">
              {document.personal.fullName || "Untitled resume"}
            </p>
            <p className="truncate text-[10.5px] text-muted">
              {document.personal.jobTitle || "Resume"} · {template.name}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdf4] px-2 py-1 text-[9px] font-semibold tracking-[0.05em] text-[#15803d] uppercase">
            <EyeOff className="size-2.5" strokeWidth={2.1} />
            Local snapshot
          </span>
        </div>

        <div>
          <label htmlFor="share-slug" className="field-label">
            Snapshot handle
          </label>
          <div
            className={cn(
              "flex h-10 w-full overflow-hidden rounded-lg border border-line bg-white transition-colors focus-within:border-[#3b82f6] focus-within:ring-[3px] focus-within:ring-rust/10",
            )}
          >
            <span className="flex shrink-0 items-center border-r border-line bg-[#f8fafc] px-2.5 font-mono text-[9.5px] text-[#64748b]">
              {origin ? `${origin.replace(/^https?:\/\//, "")}/cv/` : "yoursite.com/cv/"}
            </span>
            <input
              id="share-slug"
              value={slug}
              onChange={(event) => {
                const next = event.target.value
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^a-z0-9-]/g, "")
                  .replace(/-{2,}/g, "-")
                  .slice(0, 48);
                setSlug(next);
                setCopied(false);
              }}
              onBlur={() => {
                if (!slug.trim()) setSlug("my-resume");
              }}
              className="min-w-0 flex-1 bg-transparent px-2.5 font-mono text-[11px] text-ink outline-none placeholder:text-[#64748b]"
              placeholder="your-name"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
            />
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[#64748b]">
            Use lowercase letters, numbers, and dashes. The clean{" "}
            <span className="font-mono text-[#475569]">/cv/{cleanSlug}</span> address resolves only in
            this browser. The portable link carries your CV data in the URL and opens anywhere.
          </p>
        </div>

        <div className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#15803d]" strokeWidth={1.8} />
            <div>
              <p className="text-[11px] font-semibold text-ink">No server. No upload.</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-[#64748b]">
                The portable link embeds a compressed copy of your CV in the URL, so it opens on any
                device. Anyone who receives it can read the CV — treat it like the document itself.
                Private share links with automatic expiry are coming soon.
              </p>
            </div>
          </div>
        </div>

        {link && (
          <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                <Check className="size-3" strokeWidth={2.5} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold text-[#166534]">Your link is ready</p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-[#15803d]">
                  {origin}/cv/{cleanSlug}
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#64748b]">
                  It includes your latest design and content. Create a fresh snapshot after making
                  changes.
                </p>
                <details className="group mt-2">
                  <summary className="w-fit cursor-pointer list-none text-[10px] font-medium text-[#15803d] underline-offset-2 hover:underline">
                    View portable link
                  </summary>
                  <textarea
                    readOnly
                    value={link}
                    rows={3}
                    onFocus={(event) => event.currentTarget.select()}
                    className="mt-1.5 w-full resize-none rounded-md border border-[#bbf7d0] bg-white/80 p-2 font-mono text-[9px] leading-relaxed text-[#475569] outline-none focus:border-[#86efac]"
                    aria-label="Portable snapshot link"
                  />
                </details>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void copyExistingLink()}
                className="shrink-0 border-[#bbf7d0] bg-white/80 text-[#15803d] hover:bg-white"
              >
                {copied ? <Check className="size-3.5" strokeWidth={2.2} /> : <Copy className="size-3.5" strokeWidth={1.9} />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[10.5px] leading-relaxed text-[#b91c1c]">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
