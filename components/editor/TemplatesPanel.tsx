"use client";

import { useMemo, useState } from "react";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { TEMPLATES, TEMPLATE_CATEGORIES, TEMPLATE_MAP } from "@/lib/constants";
import type { ResumeDocument, TemplateCategory, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";

type CategoryFilter = TemplateCategory | "All";

export function TemplatesPanel({
  document,
  selected,
  onSelect,
}: {
  document: ResumeDocument;
  selected: TemplateId;
  onSelect: (template: TemplateId) => void;
}) {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const current = TEMPLATE_MAP[selected];
  const filtered = useMemo(
    () =>
      category === "All"
        ? TEMPLATES
        : TEMPLATES.filter((template) => template.category === category),
    [category],
  );

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div>
        <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Template library</h2>
        <p className="mt-0.5 text-[10.5px] text-muted">
          Twelve real designs. Switching never touches your content or settings.
        </p>
      </div>

      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {TEMPLATE_CATEGORIES.map((item) => {
          const active = item === category;
          const count =
            item === "All"
              ? TEMPLATES.length
              : TEMPLATES.filter((template) => template.category === item).length;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={active}
              className={cn(
                "flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[10px] font-medium transition-colors",
                active
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-muted hover:border-line-strong hover:text-ink-soft",
              )}
            >
              {item}
              <span
                className={cn(
                  "rounded-full px-1 text-[8.5px]",
                  active ? "bg-white/15 text-white/80" : "bg-[#eef2f7] text-[#64748b]",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {filtered.map((template) => {
          const active = template.id === selected;
          return (
            <button
              key={template.id}
              type="button"
              data-template-id={template.id}
              onClick={() => onSelect(template.id)}
              aria-label={`Use the ${template.name} template`}
              aria-pressed={active}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-white p-1.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2",
                active
                  ? "border-rust/60 shadow-[0_0_0_3px_rgba(37,99,235,0.1)]"
                  : "border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_10px_30px_-20px_rgba(15,23,42,0.16)]",
              )}
            >
              <div className="relative aspect-[210/297] overflow-hidden rounded-lg border border-line/70">
                <TemplateThumbnail id={template.id} document={document} />
                {active && (
                  <span className="absolute top-1.5 right-1.5 flex items-center gap-1 rounded-full bg-rust px-1.5 py-1 text-[7.5px] font-semibold tracking-[0.04em] text-white uppercase shadow-sm">
                    <Check className="size-2.5" strokeWidth={3} />
                    Used
                  </span>
                )}
                <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-1.5 py-[3px] text-[7px] font-semibold tracking-[0.04em] text-[#475569] uppercase shadow-sm">
                  {template.category}
                </span>
              </div>
              <div className="px-1 pt-2 pb-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      "text-[11.5px] font-semibold tracking-[-0.005em]",
                      active ? "text-rust" : "text-ink",
                    )}
                  >
                    {template.name}
                  </span>
                  {template.ats && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-[#f0fdf4] px-1 py-0.5 text-[7px] font-semibold tracking-[0.04em] text-[#15803d] uppercase">
                      <ShieldCheck className="size-2" strokeWidth={2.2} />
                      ATS
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[9.5px] text-[#64748b]">{template.tag}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-3.5">
        <div className="flex items-start gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-rust shadow-sm">
            <Sparkles className="size-3.5" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-[11.5px] font-semibold text-ink">{current.name} is selected</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[#64748b]">
              {current.description} Your typography, colors, and content stay exactly as they are
              when you switch.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
