import Link from "next/link";
import { ArrowLeft, FileWarning, LockKeyhole } from "lucide-react";
import { ResumeEditor } from "@/components/editor/ResumeEditor";
import { Brand } from "@/components/site/Brand";
import { TEMPLATES } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "CV Editor",
  description: `Build, design, import, and export a professional CV in your browser. ${TEMPLATES.length} templates, live A4 or US Letter preview, ATS checks, and PDF or Word export.`,
  path: "/editor",
});

export default function EditorPage() {
  return (
    <>
      <div id="editor-root">
        <ResumeEditor />
      </div>

      <div className="no-js-fallback fixed inset-0 z-[100] hidden min-h-dvh items-center justify-center overflow-y-auto bg-canvas px-4 py-10">
        <div className="w-full max-w-[560px] rounded-2xl border border-line bg-white p-6 shadow-[0_35px_80px_-45px_rgba(15,23,42,0.45)] sm:p-8">
          <Brand />

          <div className="mt-6 flex size-11 items-center justify-center rounded-xl border border-[#fde68a] bg-[#fffbeb] text-[#b45309]">
            <FileWarning className="size-5" strokeWidth={1.9} aria-hidden="true" />
          </div>

          <h1 className="mt-4 font-display text-[28px] leading-[1.05] font-bold tracking-[-0.04em] text-ink">
            The editor needs JavaScript.
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
            KriCV runs entirely in your browser. The live A4 or US Letter preview, saving, import,
            ATS check, and PDF or Word export all use JavaScript, so the editor cannot open with
            scripts disabled.
          </p>

          <div className="mt-5 rounded-xl border border-line bg-[#f8fafc] p-4">
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
              <LockKeyhole className="size-3.5 text-rust" strokeWidth={2} aria-hidden="true" />
              Nothing has been lost.
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              Your saved CVs are still in this browser. Enable JavaScript for this site, then reload
              the page. If you cleared site data, use a JSON backup to restore your work.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <ArrowLeft className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
              Back to the homepage
            </Link>
            <Link
              href="/data-and-backups"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-line-strong hover:bg-[#f8fafc] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              How your data is stored
            </Link>
          </div>
        </div>
      </div>

      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>#editor-root{display:none!important}.no-js-fallback{display:flex!important}</style>",
        }}
      />
    </>
  );
}
