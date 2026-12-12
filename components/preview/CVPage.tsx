import type {
  EffectiveHeaderStyle,
  PageLayout,
  ResumeDocument,
  TemplateDefinition,
} from "@/lib/types";
import type { PageGeometry, RenderBlock } from "@/lib/templates";
import { cvDataAttributes, cvStyle } from "@/components/preview/shared";
import { RenderBlock as BlockView, type BlockRendererProps } from "@/components/preview/Blocks";
import { cn } from "@/lib/utils";

function BlockList({
  blocks,
  props,
  includeGaps,
}: {
  blocks: RenderBlock[];
  props: BlockRendererProps;
  includeGaps: boolean;
}) {
  return (
    <>
      {blocks.map((block, index) => (
        <div
          key={block.id}
          data-block-id={block.id}
          style={{
            marginBottom:
              includeGaps && index < blocks.length - 1 ? `${block.gapAfter}px` : undefined,
          }}
        >
          <BlockView block={block} props={props} />
        </div>
      ))}
    </>
  );
}

export function CVPage({
  document,
  template,
  layout,
  headerStyle,
  geometry,
  headerBlocks,
  mainBlocks,
  sideBlocks,
  pageIndex,
  headerInSidebar,
  hasFullWidthHeader,
  className,
  id,
}: {
  document: ResumeDocument;
  template: TemplateDefinition;
  layout: PageLayout;
  headerStyle: EffectiveHeaderStyle;
  geometry: PageGeometry;
  headerBlocks: RenderBlock[];
  mainBlocks: RenderBlock[];
  sideBlocks: RenderBlock[];
  pageIndex: number;
  headerInSidebar: boolean;
  hasFullWidthHeader: boolean;
  className?: string;
  id?: string;
}) {
  const props: BlockRendererProps = {
    document,
    template,
    layout,
    headerStyle,
    design: document.design,
    headerVariant: "full",
  };

  const sideProps: BlockRendererProps = {
    ...props,
    headerVariant: headerInSidebar ? "sidebar" : "full",
  };
  const pageStyle = {
    ...cvStyle(document),
    width: geometry.pageWidth,
    height: geometry.pageHeight,
  };
  const formatAttributes = cvDataAttributes(document);

  if (layout === "single") {
    return (
      <article
        id={id}
        className={cn("cv-sheet cv-page", className)}
        data-template={template.id}
        data-layout="single"
        data-header-style={headerStyle}
        data-side-position={template.sidePosition ?? "left"}
        {...formatAttributes}
        style={pageStyle}
        aria-label={`${document.personal.fullName || "Resume"} — page ${pageIndex + 1}`}
      >
        <div
          className="cv-single-body"
          style={{
            paddingTop: geometry.padTop,
            paddingRight: geometry.padRight,
            paddingBottom: geometry.padBottom,
            paddingLeft: geometry.padLeft,
          }}
        >
          <BlockList blocks={mainBlocks} props={props} includeGaps />
        </div>
      </article>
    );
  }

  const showFullHeader = hasFullWidthHeader && pageIndex === 0 && headerBlocks.length > 0;
  const topPadding = showFullHeader ? 4 : geometry.padTop;
  const bottomPadding = geometry.padBottom;

  return (
    <article
      id={id}
      className={cn("cv-sheet cv-page cv-page--sidebar", className)}
      data-template={template.id}
      data-layout="sidebar"
      data-header-style={headerStyle}
      data-side-position={template.sidePosition ?? "left"}
      {...formatAttributes}
      style={pageStyle}
      aria-label={`${document.personal.fullName || "Resume"} — page ${pageIndex + 1}`}
    >
      {showFullHeader && (
        <div
          className="cv-page-header"
          style={{
            paddingTop: geometry.padTop,
            paddingRight: geometry.padRight,
            paddingLeft: geometry.padLeft,
          }}
        >
          <BlockList blocks={headerBlocks} props={props} includeGaps={false} />
        </div>
      )}

      <div
        className={cn("cv-columns", showFullHeader && "cv-columns--after-header")}
        style={{ marginTop: showFullHeader ? geometry.headerGap : 0 }}
      >
        <aside className="cv-side" style={{ width: geometry.sideWidth }}>
          <div
            className="cv-side-inner"
            style={{
              paddingTop: topPadding,
              paddingRight: geometry.sidePadX,
              paddingBottom: bottomPadding,
              paddingLeft: geometry.sidePadX,
            }}
          >
            <BlockList blocks={sideBlocks} props={sideProps} includeGaps />
          </div>
        </aside>
        <main className="cv-main" style={{ width: geometry.mainWidth }}>
          <div
            className="cv-main-inner"
            style={{
              paddingTop: topPadding,
              paddingRight: geometry.mainPadX,
              paddingBottom: bottomPadding,
              paddingLeft: geometry.mainPadX,
            }}
          >
            <BlockList blocks={mainBlocks} props={props} includeGaps />
          </div>
        </main>
      </div>
    </article>
  );
}
