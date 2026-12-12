"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { TEMPLATE_MAP } from "@/lib/constants";
import { getPageDimensions, ptToPx } from "@/lib/format";
import {
  buildBlockPlan,
  effectiveHeaderStyle,
  effectiveLayout,
  getPageGeometry,
  paginateBlocks,
  type RenderBlock,
} from "@/lib/templates";
import type { ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CVPage } from "@/components/preview/CVPage";
import { RenderBlock as BlockView, type BlockRendererProps } from "@/components/preview/Blocks";
import { cvDataAttributes, cvStyle } from "@/components/preview/shared";
import { syncPrintPageSize } from "@/lib/print";

export interface PageRequest {
  page: number;
  nonce: number;
}

function sameHeights(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = Object.keys(b);
  if (keys.length !== Object.keys(a).length) return false;
  return keys.every((key) => Math.abs((a[key] ?? 0) - (b[key] ?? 0)) < 0.5);
}

function MeasuredBlock({
  block,
  props,
}: {
  block: RenderBlock;
  props: BlockRendererProps;
}) {
  return (
    <div data-measure-id={block.id}>
      <BlockView block={block} props={props} />
    </div>
  );
}

export function PageStack({
  document: resume,
  className,
  zoom = 1,
  onPageCount,
  onFitScale,
  onActivePage,
  idPrefix = "cv",
  pageRequest,
}: {
  document: ResumeDocument;
  className?: string;
  zoom?: number;
  onPageCount?: (count: number) => void;
  onFitScale?: (scale: number) => void;
  onActivePage?: (page: number) => void;
  idPrefix?: string;
  pageRequest?: PageRequest | null;
}) {
  const template = TEMPLATE_MAP[resume.template];
  const layout = effectiveLayout(resume, template);
  const headerStyle = effectiveHeaderStyle(resume, template);
  const page = getPageDimensions(resume.format.pageSize);
  const plan = useMemo(
    () => buildBlockPlan(resume, layout, template),
    [resume, layout, template],
  );

  const probeRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [fitScale, setFitScale] = useState(1);

  const measure = useCallback(() => {
    const root = probeRef.current;
    if (!root) return;
    const next: Record<string, number> = {};
    root.querySelectorAll<HTMLElement>("[data-measure-id]").forEach((node) => {
      const key = node.dataset.measureId;
      if (key) next[key] = node.offsetHeight;
    });
    setHeights((current) => (sameHeights(current, next) ? current : next));
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, resume, layout, headerStyle, plan]);

  useEffect(() => {
    syncPrintPageSize(resume.format.pageSize);
  }, [resume.format.pageSize]);

  useEffect(() => {
    const root = probeRef.current;
    if (!root) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(root);
    const handleResize = () => measure();
    window.addEventListener("resize", handleResize);
    void document.fonts?.ready.then(() => measure());
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [measure]);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const update = () => {
      const width = stack.clientWidth;
      if (width <= 0) return;
      const next = Math.min(1, Math.round((width / page.width) * 1000) / 1000);
      setFitScale(next);
    };
    const observer = new ResizeObserver(update);
    observer.observe(stack);
    update();
    return () => observer.disconnect();
  }, [page.width]);

  useEffect(() => {
    onFitScale?.(fitScale);
  }, [fitScale, onFitScale]);

  const headerHeight = heights["cv-header"] ?? 0;
  const geometry = useMemo(
    () => getPageGeometry(resume, layout, headerHeight),
    [resume, layout, headerHeight],
  );

  const headingHeights = useMemo(() => {
    const map: Record<string, number> = {};
    [...plan.mainHeadingProbes, ...plan.sideHeadingProbes].forEach((block) => {
      if (block.section) map[block.section.id] = heights[block.id] ?? 0;
    });
    return map;
  }, [plan.mainHeadingProbes, plan.sideHeadingProbes, heights]);

  const pagination = useMemo(() => {
    const options = {
      headingHeights,
      headingGap: ptToPx(resume.format.titleGap),
    };
    if (layout === "single") {
      const main = paginateBlocks(
        plan.main,
        heights,
        geometry.firstPageHeight,
        geometry.availableHeight,
        options,
      );
      return { main, side: [] as RenderBlock[][], count: main.length };
    }

    const firstHeight = plan.hasFullWidthHeader
      ? geometry.firstPageHeight
      : geometry.availableHeight;
    const main = paginateBlocks(
      plan.main,
      heights,
      firstHeight,
      geometry.availableHeight,
      options,
    );
    const side = paginateBlocks(
      plan.side,
      heights,
      firstHeight,
      geometry.availableHeight,
      options,
    );
    return { main, side, count: Math.max(main.length, side.length) };
  }, [layout, plan, heights, geometry, headingHeights, resume.format.titleGap]);

  useEffect(() => {
    onPageCount?.(pagination.count);
  }, [pagination.count, onPageCount]);

  useEffect(() => {
    if (!pageRequest) return;
    const target = globalThis.document.getElementById(
      `${idPrefix}-page-${Math.max(1, pageRequest.page)}`,
    );
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    onActivePage?.(pageRequest.page);
    // pageRequest.nonce makes repeated jumps to the same page work.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageRequest?.nonce]);

  const baseProps: BlockRendererProps = {
    document: resume,
    template,
    layout,
    headerStyle,
    design: resume.design,
    headerVariant: "full",
  };
  const sideProps: BlockRendererProps = {
    ...baseProps,
    headerVariant: plan.headerInSidebar ? "sidebar" : "full",
  };

  const scale = Math.max(0.12, Math.min(2.4, fitScale * zoom));

  return (
    <div
      className={cn("cv-document", className)}
      style={
        {
          "--cv-print-width": page.printWidth,
          "--cv-print-height": page.printHeight,
        } as React.CSSProperties
      }
    >
      <div ref={probeRef} className="cv-probe" aria-hidden="true">
        <div
          className="cv-sheet cv-page cv-probe-page"
          data-template={template.id}
          data-layout={layout}
          data-header-style={headerStyle}
          data-side-position={template.sidePosition ?? "left"}
          {...cvDataAttributes(resume)}
          style={{ ...cvStyle(resume), width: page.width }}
        >
          {layout === "single" ? (
            <div className="cv-single-body" style={{ padding: 0, width: geometry.mainContentWidth }}>
              {plan.main.map((block) => (
                <MeasuredBlock key={block.id} block={block} props={baseProps} />
              ))}
              {plan.mainHeadingProbes.map((block) => (
                <MeasuredBlock key={block.id} block={block} props={baseProps} />
              ))}
            </div>
          ) : (
            <>
              {plan.hasFullWidthHeader && (
                <div className="cv-page-header" style={{ padding: 0 }}>
                  <div style={{ width: geometry.headerWidth }}>
                    {plan.header.map((block) => (
                      <MeasuredBlock key={block.id} block={block} props={baseProps} />
                    ))}
                  </div>
                </div>
              )}
              <div className="cv-columns" style={{ marginTop: 0 }}>
                <aside className="cv-side" style={{ width: geometry.sideWidth }}>
                  <div
                    className="cv-side-inner"
                    style={{ padding: 0, width: geometry.sideContentWidth }}
                  >
                    {plan.side.map((block) => (
                      <MeasuredBlock key={block.id} block={block} props={sideProps} />
                    ))}
                    {plan.sideHeadingProbes.map((block) => (
                      <MeasuredBlock key={block.id} block={block} props={sideProps} />
                    ))}
                  </div>
                </aside>
                <main className="cv-main" style={{ width: geometry.mainWidth }}>
                  <div
                    className="cv-main-inner"
                    style={{ padding: 0, width: geometry.mainContentWidth }}
                  >
                    {plan.main.map((block) => (
                      <MeasuredBlock key={block.id} block={block} props={baseProps} />
                    ))}
                    {plan.mainHeadingProbes.map((block) => (
                      <MeasuredBlock key={block.id} block={block} props={baseProps} />
                    ))}
                  </div>
                </main>
              </div>
            </>
          )}
        </div>
      </div>

      <div ref={stackRef} className="cv-page-stack">
        {Array.from({ length: pagination.count }).map((_, index) => (
          <div
            key={index}
            id={`${idPrefix}-page-${index + 1}`}
            className="cv-page-slot"
            style={{ width: page.width * scale, height: page.height * scale }}
          >
            <div
              className="cv-page-scale"
              style={{
                width: page.width,
                height: page.height,
                transform: `scale(${scale})`,
              }}
            >
              <CVPage
                document={resume}
                template={template}
                layout={layout}
                headerStyle={headerStyle}
                geometry={geometry}
                headerBlocks={index === 0 ? plan.header : []}
                mainBlocks={pagination.main[index] ?? []}
                sideBlocks={pagination.side[index] ?? []}
                pageIndex={index}
                headerInSidebar={plan.headerInSidebar}
                hasFullWidthHeader={plan.hasFullWidthHeader}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
