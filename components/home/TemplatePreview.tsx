"use client";

import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";
import type { TemplateId } from "@/lib/types";

export function TemplatePreview({ id }: { id: TemplateId }) {
  return <TemplateThumbnail id={id} document={DEFAULT_DOCUMENT} />;
}
