"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ListChecks,
  MapPin,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { RewriteTarget } from "@/lib/ai-rewrite";
import {
  buildChecklist,
  type ChecklistItem,
  type ChecklistTarget,
} from "@/lib/checklist";
import { lintResume, type LintIssue } from "@/lib/writing-lint";
import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

export type WritingJumpTarget = ChecklistTarget;

function jumpTargetForIssue(issue: LintIssue): WritingJumpTarget {
  if (issue.target.kind === "summary") return { kind: "summary" };
  return {
    kind: "section",
    sectionId: issue.target.sectionId,
    entryId: issue.target.entryId,
  };
}

function rewriteTargetForIssue(issue: LintIssue): RewriteTarget {
  if (issue.target.kind === "summary") return { kind: "summary" };
  return {
    kind: "entry",
    sectionId: issue.target.sectionId,
    entryId: issue.target.entryId,
  };
}

const SEVERITY_DOT: Record<LintIssue["severity"], string> = {
  high: "bg-[#dc2626]",
  medium: "bg-[#d97706]",
  low: "bg-[#2563eb]",
};

function ChecklistRow({
  item,
  onJump,
}: {
  item: ChecklistItem;
  onJump: (target: WritingJumpTarget) => void;
}) {
  const content = (
    <>
      <span
        className={cn(
          "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border",
          item.done
            ? "border-[#86efac] bg-[#f0fdf4] text-[#15803d]"
            : "border-[#cbd5e1] bg-white",
        )}
        aria-hidden="true"
      >
        {item.done ? (
          <Check className="size-2.5" strokeWidth={3} />
        ) : (
          <span className="size-1 rounded-full bg-[#cbd5e1]" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "text-[11px] font-medium",
              item.done ? "text-[#64748b]" : "text-ink",
            )}
          >
            {item.label}
          </span>
          {item.optional && (
            <span className="rounded-full border border-line bg-[#f8fafc] px-1.5 py-px text-[8.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
              Optional
            </span>
          )}
        </span>
        {!item.done && (
          <span className="mt-0.5 block text-[10px] leading-relaxed text-[#64748b]">
            {item.hint}
          </span>
        )}
      </span>
      {item.target && !item.done && (
        <ArrowUpRight
          className="mt-0.5 size-3 shrink-0 text-[#94a3b8] transition-colors group-hover:text-rust"
          strokeWidth={2}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (!item.target) {
    return <div className="flex items-start gap-2 px-2 py-1.5">{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={() => onJump(item.target!)}
      className="group flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[#f8fafc] focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
      aria-label={item.done ? `${item.label} — completed` : `${item.label} — go to section`}
    >
      {content}
    </button>
  );
}

function IssueRow({
  issue,
  onJump,
  onOpenRewrite,
}: {
  issue: LintIssue;
  onJump: (target: WritingJumpTarget) => void;
  onOpenRewrite: (target: RewriteTarget) => void;
}) {
  return (
    <li className="rounded-lg border border-line bg-[#fbfcfe] p-2">
      <div className="flex items-start gap-2">
        <span
          className={cn(
            "mt-1 size-1.5 shrink-0 rounded-full",
            SEVERITY_DOT[issue.severity],
          )}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] font-semibold tracking-[0.08em] text-[#64748b] uppercase">
            {issue.where}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug font-medium text-ink">
            {issue.message}
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-[#64748b]">
            {issue.suggestion}
          </p>
          <p className="mt-1 truncate text-[10px] text-[#94a3b8] italic">
            “{issue.excerpt}”
          </p>
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => onJump(jumpTargetForIssue(issue))}
          aria-label={`Locate: ${issue.message}`}
          className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10px] font-medium text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
        >
          <MapPin className="size-3" strokeWidth={1.9} aria-hidden="true" />
          Locate
        </button>
        <button
          type="button"
          onClick={() => onOpenRewrite(rewriteTargetForIssue(issue))}
          aria-label={`Rewrite: ${issue.message}`}
          className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10px] font-medium text-rust transition-colors hover:bg-rust-soft focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
        >
          <Sparkles className="size-3" strokeWidth={1.9} aria-hidden="true" />
          Rewrite
        </button>
      </div>
    </li>
  );
}

export function WritingCoach({
  document,
  onJump,
  onOpenRewrite,
}: {
  document: ResumeDocument;
  onJump: (target: WritingJumpTarget) => void;
  onOpenRewrite: (target?: RewriteTarget) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [showAllIssues, setShowAllIssues] = useState(false);

  const checklist = useMemo(() => buildChecklist(document), [document]);
  const lint = useMemo(() => lintResume(document), [document]);
  const openCore = checklist.coreTotal - checklist.coreDone;
  const incomplete = checklist.items.filter((item) => !item.done);
  const completed = checklist.items.filter((item) => item.done);
  const visibleIssues = showAllIssues ? lint.issues : lint.issues.slice(0, 6);
  const summary =
    openCore === 0 && lint.total === 0
      ? "All core checks clear."
      : `${openCore} core ${openCore === 1 ? "check" : "checks"} left · ${lint.total} writing ${lint.total === 1 ? "note" : "notes"}`;

  return (
    <section
      className="rounded-xl border border-line bg-white"
      aria-labelledby="writing-coach-title"
    >
      <button
        type="button"
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        className="flex w-full items-start gap-2.5 rounded-xl px-3.5 py-3 text-left transition-colors hover:bg-[#fbfcfe] focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
      >
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-line bg-rust-soft text-rust">
          <ListChecks className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span
              id="writing-coach-title"
              className="text-[11px] font-medium text-ink-soft"
            >
              CV check
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-rust">
              {checklist.score}%
            </span>
          </span>
          <span
            className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]"
            role="progressbar"
            aria-label="CV completeness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={checklist.score}
          >
            <span
              className="block h-full rounded-full bg-rust transition-[width] duration-500"
              style={{ width: `${Math.max(4, checklist.score)}%` }}
            />
          </span>
          <span className="mt-1.5 block text-[10px] leading-relaxed text-[#64748b]">
            {summary}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "mt-1 size-3.5 shrink-0 text-[#64748b] transition-transform duration-200",
            expanded && "rotate-180",
          )}
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-line px-3.5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dbeafe] bg-rust-soft/60 px-2.5 py-2">
            <p className="max-w-[220px] text-[10px] leading-relaxed text-[#475569]">
              <span className="font-semibold text-ink">AI rewrite is optional.</span> It sends
              only the passage you choose, and only after you press Send.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenRewrite()}
              className="h-7 gap-1 px-2 text-[10px]"
            >
              <WandSparkles className="size-3" strokeWidth={1.9} aria-hidden="true" />
              Rewrite a passage
            </Button>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[9.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
                Completeness
              </h3>
              <span className="text-[10px] text-muted">
                {checklist.coreDone}/{checklist.coreTotal} core
              </span>
            </div>

            {incomplete.length ? (
              <ul className="mt-1.5 space-y-0.5">
                {incomplete.map((item) => (
                  <li key={item.id}>
                    <ChecklistRow item={item} onJump={onJump} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-2 text-[10.5px] leading-relaxed text-[#166534]">
                All checks are complete. Read the finished page once more before exporting.
              </p>
            )}

            {completed.length > 0 && (
              <div className="mt-1.5">
                <button
                  type="button"
                  onClick={() => setShowDone((current) => !current)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
                  aria-expanded={showDone}
                >
                  <ChevronDown
                    className={cn("size-3 transition-transform", showDone && "rotate-180")}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  {showDone ? "Hide" : "Show"} {completed.length} completed
                </button>
                {showDone && (
                  <ul className="mt-0.5 space-y-0.5 border-t border-line pt-1">
                    {completed.map((item) => (
                      <li key={item.id}>
                        <ChecklistRow item={item} onJump={onJump} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[9.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
                Writing notes
              </h3>
              <span className="text-[10px] text-muted">{lint.total} found</span>
            </div>

            {lint.issues.length ? (
              <>
                <ul className="mt-1.5 space-y-1.5">
                  {visibleIssues.map((issue) => (
                    <IssueRow
                      key={issue.id}
                      issue={issue}
                      onJump={onJump}
                      onOpenRewrite={onOpenRewrite}
                    />
                  ))}
                </ul>
                {lint.issues.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllIssues((current) => !current)}
                    className="mt-1.5 inline-flex h-7 items-center rounded-md px-2 text-[10px] font-medium text-rust transition-colors hover:bg-rust-soft focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none"
                  >
                    {showAllIssues ? "Show fewer notes" : `Show all ${lint.issues.length} notes`}
                  </button>
                )}
              </>
            ) : (
              <p className="mt-1.5 rounded-lg border border-dashed border-[#cbd5e1] bg-[#fbfcfe] px-2.5 py-2 text-[10.5px] leading-relaxed text-[#64748b]">
                No obvious writing issues. Read it aloud once more and check every claim is
                yours.
              </p>
            )}
          </div>

          <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#64748b]">
            <Sparkles className="mt-0.5 size-3 shrink-0 text-rust" strokeWidth={1.9} aria-hidden="true" />
            Checklist and writing checks run locally. Nothing leaves this browser unless you
            choose an AI rewrite and send it to your own provider.
          </p>
        </div>
      )}
    </section>
  );
}
