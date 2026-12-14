"use client";

import { ChevronDown, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WritingTipSet } from "@/lib/writing-tips";

export function WritingTips({
  title,
  intro,
  tips,
  example,
  className,
  defaultOpen = false,
}: WritingTipSet & {
  className?: string;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn(
        "group rounded-lg border border-line bg-[#fbfcfe] text-[10.5px]",
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-2.5 py-2 font-medium text-ink-soft transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/30 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <Lightbulb className="size-3.5 shrink-0 text-rust" strokeWidth={1.9} aria-hidden="true" />
        Writing tips
        <ChevronDown
          className="ml-auto size-3.5 shrink-0 text-[#64748b] transition-transform group-open:rotate-180"
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-line px-2.5 py-2.5">
        <p className="font-medium text-ink">{title}</p>
        <p className="mt-0.5 leading-relaxed text-[#64748b]">{intro}</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 leading-relaxed text-[#475569]">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        {example && (
          <p className="mt-2 rounded-md border border-line bg-white px-2 py-1.5 leading-relaxed text-[#475569] italic">
            “{example}”
          </p>
        )}
      </div>
    </details>
  );
}
