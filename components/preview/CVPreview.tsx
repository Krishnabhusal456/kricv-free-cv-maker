"use client";

import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageStack, type PageRequest } from "@/components/preview/PageStack";

export function CVPreview({
  document,
  className,
  title,
  zoom,
  onPageCount,
  onFitScale,
  onActivePage,
  idPrefix,
  pageRequest,
}: {
  document: ResumeDocument;
  className?: string;
  title?: string;
  zoom?: number;
  onPageCount?: (count: number) => void;
  onFitScale?: (scale: number) => void;
  onActivePage?: (page: number) => void;
  idPrefix?: string;
  pageRequest?: PageRequest | null;
}) {
  return (
    <div
      className={cn("cv-preview", className)}
      data-template={document.template}
      aria-label={title ?? `Resume of ${document.personal.fullName || "candidate"}`}
    >
      <PageStack
        document={document}
        zoom={zoom}
        onPageCount={onPageCount}
        onFitScale={onFitScale}
        onActivePage={onActivePage}
        idPrefix={idPrefix}
        pageRequest={pageRequest}
      />
    </div>
  );
}
