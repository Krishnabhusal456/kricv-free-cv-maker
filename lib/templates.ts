import { PAGE_SIDE_RATIO, TEMPLATE_MAP } from "@/lib/constants";
import { effectivePageMargins, getPageDimensions, ptToPx } from "@/lib/format";
import { SIDEBAR_KINDS, getVisibleSections, isEntrySection, isSkillsSection, visibleEntries } from "@/lib/sections";
import type {
  EffectiveHeaderStyle,
  PageLayout,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  TemplateDefinition,
} from "@/lib/types";
import { clamp } from "@/lib/utils";

export interface RenderBlock {
  id: string;
  type: "header" | "summary" | "section";
  section?: ResumeSection;
  entries?: ResumeEntry[];
  showHeading?: boolean;
  headingOnly?: boolean;
  sectionIndex?: number;
  gapAfter: number;
}

export interface PageGeometry {
  layout: PageLayout;
  pageWidth: number;
  pageHeight: number;
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  headerWidth: number;
  mainWidth: number;
  mainPadX: number;
  mainContentWidth: number;
  sideWidth: number;
  sidePadX: number;
  sideContentWidth: number;
  availableHeight: number;
  firstPageHeight: number;
  headerGap: number;
}

export function effectiveLayout(
  document: ResumeDocument,
  template: TemplateDefinition = TEMPLATE_MAP[document.template],
): PageLayout {
  if (document.design.layout === "single") return "single";
  if (document.design.layout === "sidebar") return "sidebar";
  return template.layout;
}

export function effectiveHeaderStyle(
  document: ResumeDocument,
  template: TemplateDefinition = TEMPLATE_MAP[document.template],
): EffectiveHeaderStyle {
  if (document.design.headerStyle === "auto") return template.headerStyle;
  return document.design.headerStyle;
}

export function isSidebarSection(section: ResumeSection): boolean {
  return SIDEBAR_KINDS.includes(section.kind);
}

export function getPageGeometry(
  document: ResumeDocument,
  layout: PageLayout,
  headerHeight = 0,
): PageGeometry {
  const { width: pageWidth, height: pageHeight } = getPageDimensions(document.format.pageSize);
  const margins = effectivePageMargins(document.format);
  const padX = (margins.left + margins.right) / 2;
  const sectionGap = ptToPx(document.format.sectionGap);
  const template = TEMPLATE_MAP[document.template];

  if (layout === "single") {
    const contentWidth = pageWidth - margins.left - margins.right;
    const available = pageHeight - margins.top - margins.bottom;
    return {
      layout,
      pageWidth,
      pageHeight,
      padTop: margins.top,
      padBottom: margins.bottom,
      padLeft: margins.left,
      padRight: margins.right,
      headerWidth: contentWidth,
      mainWidth: pageWidth,
      mainPadX: margins.left,
      mainContentWidth: contentWidth,
      sideWidth: 0,
      sidePadX: 0,
      sideContentWidth: 0,
      availableHeight: available,
      firstPageHeight: available,
      headerGap: 0,
    };
  }

  const sideRatio = template.sideRatio ?? PAGE_SIDE_RATIO;
  const sideWidth = Math.round(pageWidth * sideRatio);
  const mainWidth = pageWidth - sideWidth;
  const mainPadX = clamp(Math.round(padX * 0.72), 24, 48);
  const sidePadX = clamp(Math.round(padX * 0.52), 20, 38);
  const headerGap = Math.round(sectionGap * 0.55);
  const fullContentHeight = pageHeight - margins.top - margins.bottom;
  // The columns below a full-width header get a small optical top padding.
  const firstPageHeight =
    headerHeight > 0
      ? Math.max(
          160,
          pageHeight - margins.top - margins.bottom - headerHeight - headerGap - 4,
        )
      : fullContentHeight;

  return {
    layout,
    pageWidth,
    pageHeight,
    padTop: margins.top,
    padBottom: margins.bottom,
    padLeft: margins.left,
    padRight: margins.right,
    headerWidth: pageWidth - margins.left - margins.right,
    mainWidth,
    mainPadX,
    mainContentWidth: mainWidth - mainPadX * 2,
    sideWidth,
    sidePadX,
    sideContentWidth: sideWidth - sidePadX * 2,
    availableHeight: fullContentHeight,
    firstPageHeight,
    headerGap,
  };
}

function sectionBlocks(
  section: ResumeSection,
  sectionIndex: number,
  document: ResumeDocument,
): RenderBlock[] {
  const sectionGap = ptToPx(document.format.sectionGap);
  const contentGap = ptToPx(document.format.blockGap);

  if (isEntrySection(section)) {
    const entries = visibleEntries(section);
    if (!entries.length) return [];
    return entries.map((entry, index) => ({
      id: `${section.id}-entry-${entry.id}`,
      type: "section",
      section,
      entries: [entry],
      showHeading: index === 0,
      sectionIndex,
      gapAfter: index === entries.length - 1 ? sectionGap : contentGap,
    }));
  }

  if (isSkillsSection(section) || section.kind === "custom") {
    return [
      {
        id: `${section.id}-block`,
        type: "section",
        section,
        showHeading: true,
        sectionIndex,
        gapAfter: sectionGap,
      },
    ];
  }

  return [];
}

function headingProbe(
  section: ResumeSection,
  sectionIndex: number,
  document: ResumeDocument,
): RenderBlock {
  return {
    id: `heading-probe-${section.id}`,
    type: "section",
    section,
    showHeading: true,
    headingOnly: true,
    sectionIndex,
    gapAfter: ptToPx(document.format.titleGap),
  };
}

export interface BlockPlan {
  header: RenderBlock[];
  main: RenderBlock[];
  side: RenderBlock[];
  mainHeadingProbes: RenderBlock[];
  sideHeadingProbes: RenderBlock[];
  headerInSidebar: boolean;
  hasFullWidthHeader: boolean;
}

export function buildBlockPlan(
  document: ResumeDocument,
  layout: PageLayout,
  template: TemplateDefinition = TEMPLATE_MAP[document.template],
): BlockPlan {
  const headerBlock: RenderBlock = {
    id: "cv-header",
    type: "header",
    gapAfter: ptToPx(document.format.sectionGap),
  };
  const summaryBlock: RenderBlock | null = document.personal.summary.trim()
    ? {
        id: "cv-summary",
        type: "summary",
        gapAfter: ptToPx(document.format.sectionGap),
      }
    : null;

  const sections = getVisibleSections(document);
  // Some templates make one section part of their visual signature. Sorting a
  // copy keeps the saved document order untouched.
  const sectionRank = (section: ResumeSection) => {
    if (template.sectionOrder === "education-first") {
      return section.kind === "education" ? 0 : 1;
    }
    if (template.sectionOrder === "experience-education") {
      return section.kind === "experience" ? 0 : section.kind === "education" ? 1 : 2;
    }
    if (template.sectionOrder === "projects-first") {
      return section.kind === "projects" ? 0 : 1;
    }
    return 0;
  };
  const orderedSections =
    template.sectionOrder && template.sectionOrder !== "default"
      ? [...sections]
          .map((section, index) => ({ section, index }))
          .sort(
            (a, b) =>
              sectionRank(a.section) - sectionRank(b.section) || a.index - b.index,
          )
          .map(({ section }) => section)
      : sections;
  const indexed = orderedSections.map((section, index) => ({ section, index: index + 1 }));

  if (layout === "single") {
    const main: RenderBlock[] = [headerBlock];
    if (summaryBlock) main.push(summaryBlock);
    const mainHeadingProbes: RenderBlock[] = [];
    indexed.forEach(({ section, index }) => {
      main.push(...sectionBlocks(section, index, document));
      mainHeadingProbes.push(headingProbe(section, index, document));
    });
    return {
      header: [headerBlock],
      main,
      side: [],
      mainHeadingProbes,
      sideHeadingProbes: [],
      headerInSidebar: false,
      hasFullWidthHeader: true,
    };
  }

  const headerInSidebar = template.headerSlot === "sidebar";
  const sideSections = indexed.filter(({ section }) => isSidebarSection(section));
  const mainSections = indexed.filter(({ section }) => !isSidebarSection(section));

  const main: RenderBlock[] = [];
  if (summaryBlock) main.push(summaryBlock);
  const mainHeadingProbes: RenderBlock[] = [];
  mainSections.forEach(({ section, index }) => {
    main.push(...sectionBlocks(section, index, document));
    mainHeadingProbes.push(headingProbe(section, index, document));
  });

  const side: RenderBlock[] = [];
  if (headerInSidebar) side.push(headerBlock);
  const sideHeadingProbes: RenderBlock[] = [];
  sideSections.forEach(({ section, index }) => {
    side.push(...sectionBlocks(section, index, document));
    sideHeadingProbes.push(headingProbe(section, index, document));
  });

  return {
    header: [headerBlock],
    main,
    side,
    mainHeadingProbes,
    sideHeadingProbes,
    headerInSidebar,
    hasFullWidthHeader: !headerInSidebar,
  };
}

export interface PaginationOptions {
  /** Height of a section heading without any entries, keyed by section id. */
  headingHeights?: Record<string, number>;
  /** Space between a repeated heading and the continued entry. */
  headingGap?: number;
}

function repeatedHeading(block: RenderBlock, options?: PaginationOptions): RenderBlock | null {
  if (block.type !== "section" || !block.section || block.showHeading !== false) return null;
  const height = options?.headingHeights?.[block.section.id] ?? 0;
  if (height <= 0) return null;
  return {
    id: `heading-probe-${block.section.id}`,
    type: "section",
    section: block.section,
    showHeading: true,
    headingOnly: true,
    sectionIndex: block.sectionIndex,
    gapAfter: options?.headingGap ?? 8,
  };
}

export function paginateBlocks(
  blocks: RenderBlock[],
  heights: Record<string, number>,
  firstPageHeight: number,
  restPageHeight: number,
  options?: PaginationOptions,
): RenderBlock[][] {
  const pages: RenderBlock[][] = [];
  let page: RenderBlock[] = [];
  let used = 0;
  let pageIndex = 0;

  const heightOf = (block: RenderBlock) => heights[block.id] ?? 0;
  const availableNow = () => (pageIndex === 0 ? firstPageHeight : restPageHeight);
  const lastGap = () => (page.length ? (page[page.length - 1].gapAfter ?? 0) : 0);

  for (const block of blocks) {
    const available = availableNow();
    const height = heightOf(block);

    if (page.length > 0 && used + lastGap() + height > available) {
      pages.push(page);
      page = [];
      used = 0;
      pageIndex += 1;

      const heading = repeatedHeading(block, options);
      if (heading) {
        const headingHeight = heightOf(heading);
        const gap = heading.gapAfter;
        if (headingHeight + gap + height <= availableNow()) {
          page.push(heading);
          used = headingHeight;
        }
      }
    }

    const gap = lastGap();
    const availableForBlock = availableNow();

    if (page.length === 0 && height > availableForBlock) {
      // A single block is taller than a page. Keep it on its own page rather than
      // dropping content; the user can reduce spacing or trim the entry.
      pages.push([block]);
      page = [];
      used = 0;
      pageIndex += 1;
      continue;
    }

    used += gap + height;
    page.push(block);
  }

  if (page.length) pages.push(page);
  return pages.length ? pages : [[]];
}

export function documentTitle(document: ResumeDocument): string {
  return document.personal.fullName.trim() || "Untitled resume";
}

export function sectionLabel(section: ResumeSection): string {
  return section.title.trim() || "Untitled section";
}
