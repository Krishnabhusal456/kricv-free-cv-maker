"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
} from "lucide-react";
import { CVPreview } from "@/components/preview/CVPreview";
import type { PageRequest } from "@/components/preview/PageStack";
import { TEMPLATE_MAP } from "@/lib/constants";
import { getPageDimensions } from "@/lib/format";
import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PreviewPane({
  document,
  mobileView,
}: {
  document: ResumeDocument;
  mobileView: "edit" | "preview";
}) {
  const [zoom, setZoom] = useState(1);
  const [fitScale, setFitScale] = useState(1);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [pageRequest, setPageRequest] = useState<PageRequest | null>(null);
  const template = TEMPLATE_MAP[document.template];
  const pageDim = getPageDimensions(document.format.pageSize);

  const handlePageCount = useCallback((count: number) => {
    setPageCount(count);
    setPage((current) => Math.min(Math.max(1, current), Math.max(1, count)));
  }, []);

  const handleFitScale = useCallback((scale: number) => setFitScale(scale), []);

  useEffect(() => {
    setPage(1);
    setPageRequest(null);
  }, [document.template]);

  const zoomBy = (delta: number) => {
    setZoom((current) => Math.min(2, Math.max(0.5, Math.round((current + delta) * 100) / 100)));
  };

  const jumpToPage = (next: number) => {
    const target = Math.min(Math.max(1, next), pageCount);
    setPage(target);
    setPageRequest({ page: target, nonce: Date.now() });
  };

  return (
    <section
      className={cn(
        "preview-pane h-full min-w-0 flex-1 flex-col lg:flex",
        mobileView === "edit" ? "hidden" : "flex",
      )}
      aria-label="Live resume preview"
    >
      <div className="no-print flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line bg-white px-3 lg:h-14 lg:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
          </span>
          <span className="hidden text-[11px] font-medium text-ink-soft sm:inline">Live preview</span>
          <span className="hidden h-3.5 w-px bg-line-strong sm:block" aria-hidden="true" />
          <span className="truncate text-[10.5px] text-muted">
            {template.name} · {template.category}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <div className="mr-1 flex items-center rounded-lg border border-line bg-white/80 p-0.5">
            <button
              type="button"
              className="icon-button size-6 rounded-md"
              onClick={() => jumpToPage(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
              title="Previous page"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2} />
            </button>
            <span className="min-w-[52px] px-1 text-center font-mono text-[9.5px] text-[#475569]">
              {page} / {pageCount}
            </span>
            <button
              type="button"
              className="icon-button size-6 rounded-md"
              onClick={() => jumpToPage(page + 1)}
              disabled={page >= pageCount}
              aria-label="Next page"
              title="Next page"
            >
              <ChevronRight className="size-3.5" strokeWidth={2} />
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-line bg-white/80 p-0.5">
            <button
              type="button"
              className="icon-button size-6 rounded-md"
              onClick={() => zoomBy(-0.1)}
              disabled={zoom <= 0.5}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <Minus className="size-3" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="min-w-[40px] px-1 text-center font-mono text-[9.5px] text-[#475569] hover:text-ink"
              title="Reset zoom"
            >
              {Math.round(fitScale * zoom * 100)}%
            </button>
            <button
              type="button"
              className="icon-button size-6 rounded-md"
              onClick={() => zoomBy(0.1)}
              disabled={zoom >= 2}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <Plus className="size-3" strokeWidth={2.2} />
            </button>
          </div>

          <span className="hidden items-center gap-1 rounded-full border border-line bg-white/70 px-2 py-1 text-[9.5px] text-muted xl:inline-flex">
            <Maximize2 className="size-2.5" strokeWidth={2} />
            {pageDim.label}
          </span>
        </div>
      </div>

      <div className="preview-scroll workspace-grid min-h-0 flex-1 overflow-auto">
        <div className="preview-pad mx-auto w-full max-w-[880px] px-3 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-8 lg:pt-8 lg:pb-10">
          <CVPreview
            document={document}
            zoom={zoom}
            onPageCount={handlePageCount}
            onFitScale={handleFitScale}
            onActivePage={setPage}
            idPrefix="editor"
            pageRequest={pageRequest}
          />
          <div className="no-print mx-auto mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.5px] text-[#64748b]">
            <span>
              {pageDim.label} · {pageDim.labelMetric}
            </span>
            <span aria-hidden="true">·</span>
            <span>{pageCount === 1 ? "One page" : `${pageCount} pages`}</span>
            <span aria-hidden="true">·</span>
            <span>Exports match this layout</span>
          </div>
        </div>
      </div>
    </section>
  );
}
