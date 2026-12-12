"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Eye, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import { TEMPLATES, TEMPLATE_CATEGORIES, TEMPLATE_MAP } from "@/lib/constants";
import type { ResumeDocument, TemplateCategory, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CVPreview } from "@/components/preview/CVPreview";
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
  const [query, setQuery] = useState("");
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const current = TEMPLATE_MAP[selected];
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return TEMPLATES.filter((template) => {
      if (category !== "All" && template.category !== category) return false;
      if (!search) return true;
      return `${template.name} ${template.tag}`.toLowerCase().includes(search);
    });
  }, [category, query]);

  const previewDocument = useMemo<ResumeDocument | null>(
    () => (previewId ? { ...document, template: previewId } : null),
    [document, previewId],
  );
  const previewTemplate = previewId ? TEMPLATE_MAP[previewId] : null;

  useEffect(() => {
    if (!previewId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewId]);

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div>
        <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Template library</h2>
        <p className="mt-0.5 text-[10.5px] text-muted">
          {TEMPLATES.length} real designs. Switching never touches your content or settings.
        </p>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#94a3b8]"
          strokeWidth={1.9}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search templates by name"
          aria-label="Search templates by name"
          className="h-9 w-full rounded-lg border border-line bg-white pr-8 pl-8 text-[11px] text-ink transition-colors placeholder:text-[#94a3b8] focus:border-line-strong focus:ring-2 focus:ring-rust/15 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear template search"
            className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:outline-none"
          >
            <X className="size-3" strokeWidth={2.2} />
          </button>
        )}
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
              aria-label={`Filter templates: ${item}`}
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

      <div className="flex items-center justify-between gap-3">
        <p className="text-[9.5px] font-medium tracking-[0.02em] text-[#64748b]">
          Showing {filtered.length} of {TEMPLATES.length}
        </p>
        {(query || category !== "All") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="text-[9.5px] font-semibold text-rust transition-colors hover:text-rust-dark focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:outline-none"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {!filtered.length && (
          <div className="col-span-2 flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-[#f8fafc] px-6 py-10 text-center">
            <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#94a3b8] shadow-sm">
              <Search className="size-4" strokeWidth={1.8} />
            </span>
            <p className="mt-3 text-[11.5px] font-semibold text-ink">No templates found</p>
            <p className="mt-1 max-w-[240px] text-[10px] leading-relaxed text-[#64748b]">
              Try another name or clear the category filter to see the full library.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="mt-3 inline-flex h-7 items-center rounded-lg bg-ink px-3 text-[10px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Show all templates
            </button>
          </div>
        )}
        {filtered.map((template) => {
          const active = template.id === selected;
          return (
            <div
              key={template.id}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-white p-1.5 transition-all duration-200",
                active
                  ? "border-rust/60 shadow-[0_0_0_3px_rgba(37,99,235,0.1)]"
                  : "border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_10px_30px_-20px_rgba(15,23,42,0.16)]",
              )}
            >
              <button
                type="button"
                data-template-id={template.id}
                onClick={() => onSelect(template.id)}
                aria-label={`Use the ${template.name} template`}
                aria-pressed={active}
                className="block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2"
              >
                <div
                  className="relative overflow-hidden rounded-lg border border-line/70"
                  style={{
                    aspectRatio:
                      document.format.pageSize === "letter" ? "8.5 / 11" : "210 / 297",
                  }}
                >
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
                  <div className="mt-0.5 flex items-center justify-between gap-1">
                    <p className="truncate text-[9.5px] text-[#64748b]">{template.tag}</p>
                    <span className="shrink-0 text-[8px] font-semibold tracking-[0.04em] text-[#94a3b8] uppercase transition-colors group-hover:text-rust">
                      {active ? "Selected" : "Use"}
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPreviewId(template.id)}
                aria-label={`Preview ${template.name} full size`}
                className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/95 px-1.5 py-1 text-[7px] font-semibold tracking-[0.04em] text-[#475569] uppercase shadow-sm transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35"
              >
                <Eye className="size-2.5" strokeWidth={2.2} />
                Preview
              </button>
            </div>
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
            <button
              type="button"
              onClick={() => setPreviewId(selected)}
              className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-rust transition-colors hover:text-rust-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2"
            >
              <Eye className="size-3" strokeWidth={2} />
              Preview full size
            </button>
          </div>
        </div>
      </div>

      {previewId && previewDocument && previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-3 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-preview-title"
            className="animate-modal-in flex max-h-[94vh] w-full max-w-[1080px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-[0.16em] text-muted uppercase">
                  Full-size preview
                </p>
                <h3
                  id="template-preview-title"
                  className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-ink"
                >
                  {previewTemplate.name}
                </h3>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                  {previewTemplate.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                aria-label="Close template preview"
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35"
              >
                <X className="size-4" strokeWidth={2} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-auto bg-[#eef2f7] p-3 sm:p-6">
              <div className="mx-auto max-w-[820px]">
                <CVPreview document={previewDocument} idPrefix={`template-preview-${previewId}`} />
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-[10.5px] leading-relaxed text-muted">
                Read-only preview. Choosing this template keeps every CV field and design setting
                exactly as it is.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelect(previewId);
                  setPreviewId(null);
                }}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-[11px] font-semibold text-white transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2"
              >
                <Check className="size-3.5" strokeWidth={2.5} />
                Use this template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
