"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Plus, ScanSearch, ShieldCheck, Sparkles, Target } from "lucide-react";
import {
  analyzeAts,
  readJobDescription,
  saveJobDescription,
} from "@/lib/ats";
import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

const SAMPLE_JD =
  "We are hiring a product designer to own end-to-end flows, build design systems, and partner with engineering. Experience with user research, prototyping, accessibility, and Figma is required. Strong communication and stakeholder management skills are a plus.";

export function AtsCard({
  document,
  recordId,
  onAddKeywords,
}: {
  document: ResumeDocument;
  recordId: string;
  onAddKeywords: (keywords: string[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [jobDescription, setJobDescription] = useState("");

  useEffect(() => {
    setJobDescription(readJobDescription(recordId));
  }, [recordId]);

  const analysis = useMemo(
    () => analyzeAts(document, jobDescription),
    [document, jobDescription],
  );
  const hasJobDescription = jobDescription.trim().length >= 20;
  const hasKeywords = analysis.keywords.length > 0;
  const scoreTone =
    analysis.score >= 75
      ? "text-[#15803d]"
      : analysis.score >= 45
        ? "text-[#b45309]"
        : "text-[#b91c1c]";
  const barTone =
    analysis.score >= 75
      ? "bg-[#16a34a]"
      : analysis.score >= 45
        ? "bg-[#d97706]"
        : "bg-[#dc2626]";

  const updateJobDescription = (value: string) => {
    setJobDescription(value);
    saveJobDescription(recordId, value);
  };

  return (
    <div className="rounded-xl border border-line bg-white">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls="ats-keyword-panel"
        className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-[#eff6ff] text-rust">
          <Target className="size-3.5" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11.5px] font-semibold text-ink">ATS keyword match</span>
          <span className="block text-[10px] text-muted">
            Compare your CV with a job description.
          </span>
        </span>
        {hasKeywords ? (
          <span
            className={cn(
              "rounded-full border border-line bg-white px-2 py-0.5 font-mono text-[10px] font-semibold",
              scoreTone,
            )}
          >
            {analysis.score}%
          </span>
        ) : (
          <span className="rounded-full border border-line bg-[#f8fafc] px-2 py-0.5 text-[9px] font-medium text-muted">
            New
          </span>
        )}
        <ChevronDown
          className={cn("size-3.5 shrink-0 text-[#64748b] transition-transform", expanded && "rotate-180")}
          strokeWidth={1.9}
        />
      </button>

      {expanded && (
        <div id="ats-keyword-panel" className="border-t border-line px-3.5 py-3">
          <label
            htmlFor="ats-job-description"
            className="text-[10px] font-semibold tracking-[0.1em] text-[#64748b] uppercase"
          >
            Job description
          </label>
          <textarea
            id="ats-job-description"
            className="field-input mt-1.5 min-h-[92px] resize-y text-[11px] leading-relaxed"
            rows={5}
            value={jobDescription}
            onChange={(event) => updateJobDescription(event.target.value)}
            placeholder={SAMPLE_JD}
            spellCheck
            aria-describedby="ats-job-description-hint"
          />
          <p id="ats-job-description-hint" className="mt-1 text-[9.5px] leading-relaxed text-[#64748b]">
            Paste the posting here. It stays in this browser and is never uploaded.
          </p>

          {hasJobDescription && hasKeywords ? (
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[10.5px] font-medium text-ink-soft">
                  <ScanSearch className="size-3 text-muted" strokeWidth={1.9} />
                  {analysis.matched.length} of {analysis.keywords.length} key terms found
                </span>
                <span className={cn("font-mono text-[11px] font-semibold", scoreTone)}>
                  {analysis.score}%
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]"
                role="progressbar"
                aria-label="ATS keyword match"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={analysis.score}
              >
                <div
                  className={cn("h-full rounded-full transition-[width] duration-500", barTone)}
                  style={{ width: `${Math.max(3, analysis.score)}%` }}
                />
              </div>

              {analysis.missing.length > 0 && (
                <div className="mt-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9.5px] font-semibold tracking-[0.1em] text-[#64748b] uppercase">
                      Missing terms
                    </p>
                    {analysis.missing.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onAddKeywords(analysis.missing)}
                        className="text-[9.5px] font-medium text-rust hover:underline"
                      >
                        Add all to skills
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {analysis.missing.map((keyword) => (
                      <button
                        key={keyword}
                        type="button"
                        onClick={() => onAddKeywords([keyword])}
                        className="inline-flex items-center gap-1 rounded border border-[#fecaca] bg-[#fef2f2] px-1.5 py-0.5 text-[9.5px] text-[#b91c1c] transition-colors hover:border-[#fca5a5] hover:bg-[#fee2e2]"
                        title={`Add “${keyword}” to your skills`}
                        aria-label={`Add ${keyword} to skills`}
                      >
                        <Plus className="size-2.5" strokeWidth={2.4} />
                        {keyword}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[9px] leading-relaxed text-[#64748b]">
                    Only add terms that genuinely describe your experience. Keywords are a
                    prompt, not a checklist.
                  </p>
                </div>
              )}

              {analysis.matched.length > 0 && (
                <div className="mt-3">
                  <p className="text-[9.5px] font-semibold tracking-[0.1em] text-[#64748b] uppercase">
                    Already in your CV
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {analysis.matched.slice(0, 12).map((keyword) => (
                      <span
                        key={keyword}
                        className="inline-flex items-center gap-1 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-1.5 py-0.5 text-[9.5px] text-[#15803d]"
                      >
                        <ShieldCheck className="size-2.5" strokeWidth={2.2} />
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : hasJobDescription ? (
            <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2.5 py-2 text-[10px] leading-relaxed text-[#92400e]">
              <Sparkles className="mt-0.5 size-3 shrink-0" strokeWidth={1.9} />
              Add a little more detail to the posting — skills, tools, and responsibilities — to
              see a useful match.
            </p>
          ) : (
            <div className="mt-2.5 rounded-lg border border-line bg-[#f8fafc] px-2.5 py-2">
              <p className="text-[10px] font-medium text-ink-soft">How the score works</p>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#64748b]">
                KriCV pulls the most repeated skills and phrases from the posting, then checks
                your visible CV content. Aim for the language you can honestly claim.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
