"use client";

import { useState } from "react";
import {
  AlignLeft,
  CheckCheck,
  ChevronsDownUp,
  ChevronsUpDown,
  MessageSquareText,
  PenLine,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  PARAGRAPH_LABELS,
  TONE_OPTIONS,
  type LetterParagraphKey,
  type LetterTone,
} from "@/lib/cover-letter";

export type WritingTool =
  | "improve"
  | "grammar"
  | "professional"
  | "shorten"
  | "expand"
  | "tone"
  | "rewrite";

const PARAGRAPH_KEYS: LetterParagraphKey[] = ["opening", "qualifications", "value", "closing"];

export function WritingAssist({
  onApply,
}: {
  onApply: (tool: WritingTool, key: LetterParagraphKey, tone: LetterTone) => void;
}) {
  const [target, setTarget] = useState<LetterParagraphKey>("opening");
  const [tone, setTone] = useState<LetterTone>("professional");

  const tools: Array<{
    id: WritingTool;
    label: string;
    icon: typeof PenLine;
  }> = [
    { id: "improve", label: "Improve writing", icon: WandSparkles },
    { id: "grammar", label: "Fix grammar", icon: CheckCheck },
    { id: "professional", label: "More professional", icon: PenLine },
    { id: "shorten", label: "Shorten", icon: ChevronsDownUp },
    { id: "expand", label: "Expand", icon: ChevronsUpDown },
    { id: "tone", label: "Change tone", icon: MessageSquareText },
    { id: "rewrite", label: "Rewrite paragraph", icon: Sparkles },
  ];

  return (
    <section className="cl-writing-card" aria-labelledby="writing-assistance-title">
      <div className="cl-writing-heading">
        <span className="flex size-7 items-center justify-center rounded-lg bg-rust-soft text-rust">
          <WandSparkles className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div>
          <h3 id="writing-assistance-title">Writing assistance</h3>
          <p>Optional local editing tools. Your words never leave this browser.</p>
        </div>
      </div>

      <div className="cl-writing-controls">
        <label>
          <span>Refine paragraph</span>
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value as LetterParagraphKey)}
            className="field-input h-9 min-h-0 py-1.5 text-[12px]"
          >
            {PARAGRAPH_KEYS.map((key) => (
              <option key={key} value={key}>
                {PARAGRAPH_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Tone</span>
          <select
            value={tone}
            onChange={(event) => setTone(event.target.value as LetterTone)}
            className="field-input h-9 min-h-0 py-1.5 text-[12px]"
          >
            {TONE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="cl-writing-tools">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Button
              key={tool.id}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onApply(tool.id, target, tone)}
              className="justify-start gap-1.5 px-2 text-[10.5px]"
            >
              <Icon className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              {tool.label}
            </Button>
          );
        })}
      </div>

      <p className="cl-writing-note">
        <AlignLeft className="size-3 shrink-0" strokeWidth={1.9} aria-hidden="true" />
        These rule-based tools rephrase the text you provide. They never add qualifications,
        employers, or achievements.
      </p>
    </section>
  );
}
