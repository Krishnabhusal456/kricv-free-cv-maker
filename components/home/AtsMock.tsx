import Link from "next/link";
import {
  ArrowRight,
  Check,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { analyzeAts } from "@/lib/ats";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";

const SAMPLE_JOB =
  "We are hiring a senior product designer to own end-to-end flows, build design systems, and partner with engineering. Experience with user research, prototyping, accessibility, and Figma is required. Strong communication and stakeholder management skills are a plus. You will work with React and design tokens, run usability testing, and mentor designers.";

const SAMPLE_ANALYSIS = analyzeAts(DEFAULT_DOCUMENT, SAMPLE_JOB);

const HIGHLIGHTS = [
  "Finds the terms a posting actually repeats, not every word on the page.",
  "Shows what is already in your CV and what is missing, side by side.",
  "Suggests additions without inventing experience you cannot defend.",
];

export function AtsMock() {
  const found = SAMPLE_ANALYSIS.matched;
  const missing = SAMPLE_ANALYSIS.missing;

  return (
    <section
      id="ats"
      aria-labelledby="ats-title"
      className="scroll-mt-20 border-y border-line/70 bg-white/60 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-rust uppercase">
            ATS keyword check
          </p>
          <h2
            id="ats-title"
            className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
          >
            A second pair of eyes, before you apply.
          </h2>
          <p className="mt-3 max-w-[430px] text-[13.5px] leading-relaxed text-muted">
            Paste the job description. KriCV pulls out the terms that matter, checks them against
            the CV you can actually see, and shows the gaps in plain language.
          </p>

          <ul className="mt-6 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#15803d]">
                  <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/editor"
              prefetch={false}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Run the check on your CV
              <ArrowRight className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-muted">
              <ShieldCheck className="size-3.5 text-[#15803d]" strokeWidth={2} aria-hidden="true" />
              No upload. The posting stays in your browser.
            </span>
          </div>

          <p className="mt-5 max-w-[420px] text-[10.5px] leading-relaxed text-muted">
            The report below is a real analysis of the sample CV against a sample product-design
            posting. It is an illustration, not a promise that any CV will pass a particular ATS.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] bg-[#dbeafe]/60 blur-2xl"
          />

          <div className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-[0_35px_80px_-45px_rgba(15,23,42,0.45)]">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-[#fbfcfe] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-[#dbeafe] bg-rust-soft text-rust">
                  <Target className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-ink">ATS keyword match</p>
                  <p className="truncate text-[9.5px] text-muted">Sample CV · Product designer</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-white px-2 py-0.5 text-[8.5px] font-semibold tracking-[0.08em] text-[#64748b] uppercase">
                <Sparkles className="size-2.5" strokeWidth={2} aria-hidden="true" />
                Example
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold tracking-[0.14em] text-muted uppercase">
                    Match score
                  </p>
                  <p className="mt-1 font-display text-[38px] leading-none font-bold tracking-[-0.05em] text-[#b45309]">
                    {SAMPLE_ANALYSIS.score}%
                  </p>
                </div>
                <p className="pb-1 text-right text-[10.5px] leading-relaxed text-ink-soft">
                  <span className="font-semibold text-ink">{found.length}</span> of{" "}
                  {SAMPLE_ANALYSIS.keywords.length} key terms found
                </p>
              </div>

              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]"
                role="progressbar"
                aria-label="Example ATS keyword match"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={SAMPLE_ANALYSIS.score}
              >
                <div
                  className="h-full rounded-full bg-[#d97706]"
                  style={{ width: `${Math.max(3, SAMPLE_ANALYSIS.score)}%` }}
                />
              </div>

              <div className="mt-4 rounded-xl border border-line bg-[#f8fafc] p-3">
                <p className="text-[9px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Job description
                </p>
                <p className="mt-1.5 line-clamp-3 text-[10.5px] leading-relaxed text-ink-soft">
                  {SAMPLE_JOB}
                </p>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3">
                  <p className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.12em] text-[#15803d] uppercase">
                    <ShieldCheck className="size-3" strokeWidth={2.2} aria-hidden="true" />
                    Found in your CV
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {found.slice(0, 8).map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded border border-[#bbf7d0] bg-white/70 px-1.5 py-0.5 text-[9.5px] text-[#15803d]"
                      >
                        {keyword}
                      </span>
                    ))}
                    {found.length > 8 ? (
                      <span className="px-1 py-0.5 text-[9.5px] font-medium text-[#15803d]">
                        +{found.length - 8} more
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3">
                  <p className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.12em] text-[#b91c1c] uppercase">
                    <ScanSearch className="size-3" strokeWidth={2.2} aria-hidden="true" />
                    Worth adding
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {missing.map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded border border-[#fecaca] bg-white/70 px-1.5 py-0.5 text-[9.5px] text-[#b91c1c]"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2.5 py-2 text-[9.5px] leading-relaxed text-[#92400e]">
                <Sparkles className="mt-0.5 size-3 shrink-0" strokeWidth={1.9} aria-hidden="true" />
                Only add terms that honestly describe your experience. A keyword match is a
                prompt, not a checklist — and no tool can guarantee an ATS result.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
