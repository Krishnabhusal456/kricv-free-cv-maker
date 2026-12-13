"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  FileSearch,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { CVPreview } from "@/components/preview/CVPreview";
import { TEMPLATE_MAP } from "@/lib/constants";
import { getPageDimensions } from "@/lib/format";
import { printResume } from "@/lib/print";
import { decodeShareDocument, getShareCodeFromHash } from "@/lib/share";
import { readPublishedDocument } from "@/lib/storage";
import type { ResumeDocument } from "@/lib/types";

type LoadState = "loading" | "ready" | "missing";

export function CVSharePage({ slug }: { slug: string }) {
  const [document, setDocument] = useState<ResumeDocument | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setState("loading");
      const code = getShareCodeFromHash();
      let resume: ResumeDocument | null = null;

      if (code) {
        resume = await decodeShareDocument(code);
      } else {
        resume = readPublishedDocument(slug);
      }

      if (!active) return;
      if (!resume) {
        setState("missing");
        return;
      }

      setDocument(resume);
      setState("ready");
    };

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  // Next.js writes the route metadata title after hydration, so apply the resume title
  // shortly after to avoid it being replaced by the generic "Shared resume" title.
  useEffect(() => {
    if (!document) return;
    const title = `${document.personal.fullName || "Shared resume"} — KriCV`;
    const timer = window.setTimeout(() => {
      window.document.title = title;
    }, 250);
    return () => window.clearTimeout(timer);
  }, [document]);

  const templateName = document ? TEMPLATE_MAP[document.template]?.name : null;

  return (
    <>
      <div className="share-screen flex min-h-dvh flex-col bg-canvas">
        <header className="no-print sticky top-0 z-30 border-b border-line bg-[#fbfcfe]/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="KriCV home">
              <span className="relative flex size-8 items-center justify-center rounded-[9px] bg-ink shadow-[0_2px_6px_rgba(15,23,42,0.22)]">
                <span className="font-display text-[17px] leading-none font-bold text-white">K</span>
                <span className="absolute right-[3px] bottom-[3px] size-[5px] rounded-full bg-rust" />
              </span>
              <span className="font-display text-[21px] leading-none font-bold tracking-[-0.035em]">
                KriCV
              </span>
              <span className="hidden text-[9px] font-semibold tracking-[0.14em] text-[#64748b] uppercase lg:inline">
                Free CV maker
              </span>
            </Link>

            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="h-5 w-px bg-line" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[9.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                <LockKeyhole className="size-2.5" strokeWidth={2} />
                Read-only
              </span>
              {document && (
                <span className="max-w-[220px] truncate text-[11.5px] text-muted">
                  {document.personal.fullName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void printResume(document?.design.fontFamily, document?.format.pageSize)
                }
                disabled={state !== "ready"}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-white px-3 text-[12px] font-medium text-ink transition-colors hover:border-line-strong hover:bg-[#f8fafc] disabled:opacity-50"
              >
                <Download className="size-3.5" strokeWidth={1.9} />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </button>
              <Link
                href="/editor"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-ink bg-ink px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#1e293b]"
              >
                <span className="hidden sm:inline">Create My Free CV</span>
                <span className="sm:hidden">Create CV</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </header>

        {state === "loading" && (
          <main className="workspace-grid flex flex-1 items-start justify-center px-4 py-10 sm:px-6">
            <div className="w-full max-w-[794px]">
              <div className="paper-shadow min-h-[680px] animate-pulse bg-white px-10 py-12">
                <div className="h-3 w-20 rounded bg-[#e2e8f0]" />
                <div className="mt-5 h-9 w-2/3 rounded bg-[#e2e8f0]" />
                <div className="mt-3 h-3 w-1/3 rounded bg-[#e2e8f0]" />
                <div className="mt-10 h-px w-full bg-[#e2e8f0]" />
                <div className="mt-8 space-y-3">
                  <div className="h-2.5 w-24 rounded bg-[#e2e8f0]" />
                  <div className="h-3 w-full rounded bg-[#eef2f7]" />
                  <div className="h-3 w-11/12 rounded bg-[#eef2f7]" />
                  <div className="h-3 w-4/5 rounded bg-[#eef2f7]" />
                </div>
                <div className="mt-10 space-y-3">
                  <div className="h-2.5 w-20 rounded bg-[#e2e8f0]" />
                  <div className="h-3 w-full rounded bg-[#eef2f7]" />
                  <div className="h-3 w-10/12 rounded bg-[#eef2f7]" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-muted">
                <Loader2 className="size-3 animate-spin" strokeWidth={2} />
                Opening resume…
              </div>
            </div>
          </main>
        )}

        {state === "missing" && (
          <main className="flex flex-1 items-center justify-center px-4 py-16">
            <div className="w-full max-w-md text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-line bg-white shadow-[0_12px_35px_-20px_rgba(15,23,42,0.16)]">
                <FileSearch className="size-6 text-rust" strokeWidth={1.7} />
              </div>
              <p className="mt-6 text-[10px] font-semibold tracking-[0.16em] text-[#64748b] uppercase">
                Read-only resume
              </p>
              <h1 className="mt-2 font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em]">
                This resume isn&apos;t here.
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[12.5px] leading-relaxed text-muted">
                The link may be incomplete, or this CV is not saved as a local snapshot in this browser. Ask the
                owner for a fresh link — or start your own.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/editor"
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-ink px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#1e293b]"
                >
                  Create My Free CV
                  <ArrowUpRight className="size-3.5" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-white px-3.5 text-[12px] font-medium transition-colors hover:border-line-strong"
                >
                  <ArrowLeft className="size-3.5" strokeWidth={1.9} />
                  Go back
                </button>
              </div>
              <p className="mt-8 inline-flex items-center gap-1.5 text-[10px] text-[#64748b]">
                <ShieldCheck className="size-3" strokeWidth={1.9} />
                Client-side and private by design
              </p>
            </div>
          </main>
        )}

        {state === "ready" && document && (
          <main className="workspace-grid min-h-0 flex-1">
            <div className="mx-auto w-full max-w-[1160px] px-3 pt-5 pb-10 sm:px-6 sm:pt-7 lg:pt-9">
              <div className="mx-auto mb-4 flex max-w-[794px] items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold tracking-[0.16em] text-[#64748b] uppercase">
                    Shared resume
                  </p>
                  <p className="mt-1 max-w-[54ch] truncate text-[12px] text-[#475569]">
                    {document.personal.fullName}
                    {document.personal.jobTitle ? ` · ${document.personal.jobTitle}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-line bg-white/70 px-2.5 py-1 text-[9.5px] font-medium text-muted">
                  {templateName} template · {getPageDimensions(document.format.pageSize).label} ·{" "}
                  {pageCount === 1 ? "1 page" : `${pageCount} pages`}
                </span>
              </div>

              <div className="mx-auto w-full max-w-[830px]">
                <CVPreview
                  document={document}
                  onPageCount={setPageCount}
                  idPrefix="share"
                />
              </div>

              <div className="mx-auto mt-5 flex flex-col items-center justify-between gap-3 text-[10px] text-[#64748b] sm:flex-row">
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole className="size-3" strokeWidth={1.9} />
                  Read-only · This link can be viewed by anyone who has it
                </span>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 font-medium text-[#475569] underline-offset-2 hover:text-ink hover:underline"
                >
                  Made with KriCV — Free CV Maker
                  <ArrowUpRight className="size-3" strokeWidth={1.9} />
                </Link>
              </div>
            </div>
          </main>
        )}
      </div>
    </>
  );
}
