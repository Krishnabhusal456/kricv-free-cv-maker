"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TEMPLATE_MAP } from "@/lib/constants";
import { getPageDimensions } from "@/lib/format";
import {
  buildBlockPlan,
  effectiveHeaderStyle,
  effectiveLayout,
  getPageGeometry,
} from "@/lib/templates";
import type { ResumeDocument, TemplateId } from "@/lib/types";
import { CVPage } from "@/components/preview/CVPage";

export function TemplateThumbnail({
  id,
  document,
}: {
  id: TemplateId;
  document: ResumeDocument;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.2);
  const page = getPageDimensions(document.format.pageSize);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      const width = frame.clientWidth;
      if (width > 0) setScale(width / page.width);
    };
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    update();
    return () => observer.disconnect();
  }, [page.width]);

  const previewDocument = useMemo<ResumeDocument>(
    () => ({ ...document, template: id }),
    [document, id],
  );
  const template = TEMPLATE_MAP[id];
  const layout = effectiveLayout(previewDocument, template);
  const headerStyle = effectiveHeaderStyle(previewDocument, template);
  const plan = useMemo(
    () => buildBlockPlan(previewDocument, layout, template),
    [previewDocument, layout, template],
  );
  const geometry = useMemo(
    () => getPageGeometry(previewDocument, layout, 0),
    [previewDocument, layout],
  );

  return (
    <div
      ref={frameRef}
      className="relative h-full w-full overflow-hidden bg-white"
      aria-hidden="true"
    >
      <div
        className="pointer-events-none origin-top-left"
        style={{
          width: page.width,
          height: page.height,
          transform: `scale(${scale})`,
        }}
      >
        <CVPage
          document={previewDocument}
          template={template}
          layout={layout}
          headerStyle={headerStyle}
          geometry={geometry}
          headerBlocks={plan.header}
          mainBlocks={plan.main}
          sideBlocks={plan.side}
          pageIndex={0}
          headerInSidebar={plan.headerInSidebar}
          hasFullWidthHeader={plan.hasFullWidthHeader}
        />
      </div>
    </div>
  );
}
