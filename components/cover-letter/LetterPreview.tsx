"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import {
  COVER_LETTER_PAGE_HEIGHT,
  COVER_LETTER_PAGE_WIDTH,
  COVER_LETTER_TEMPLATE_MAP,
  formatLetterDate,
  type CoverLetterData,
  type CoverLetterDraft,
  type CoverLetterTemplateId,
} from "@/lib/cover-letter";
import { draftParagraphEntries, recipientLines } from "@/lib/cover-letter-writing";
import { fontStack } from "@/lib/fonts";
import { getInitials } from "@/lib/utils";

type LetterBlock =
  | { id: string; kind: "meta" }
  | { id: string; kind: "greeting"; text: string }
  | {
      id: string;
      kind: "paragraph";
      text: string;
      paragraphKey: string;
      lastChunk: boolean;
    }
  | { id: string; kind: "signoff" };

interface LetterPreviewProps {
  letter: CoverLetterData;
  draft: CoverLetterDraft;
  onPageCount?: (count: number) => void;
}

const PARAGRAPH_CHUNK_LIMIT = 540;

function splitParagraph(value: string): string[] {
  const clean = value.trim();
  if (!clean) return [];
  if (clean.length <= PARAGRAPH_CHUNK_LIMIT) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  let current = "";

  const pushWords = (sentence: string) => {
    if (sentence.length <= PARAGRAPH_CHUNK_LIMIT) {
      chunks.push(sentence.trim());
      return;
    }
    let words = sentence.split(/\s+/);
    while (words.length) {
      let part = "";
      while (words.length && (part + " " + words[0]).trim().length <= PARAGRAPH_CHUNK_LIMIT) {
        part = `${part} ${words.shift()}`.trim();
      }
      if (!part) part = words.shift() ?? "";
      if (part) chunks.push(part.trim());
    }
  };

  for (const sentence of sentences) {
    const next = `${current} ${sentence.trim()}`.trim();
    if (next.length <= PARAGRAPH_CHUNK_LIMIT) {
      current = next;
    } else {
      if (current) chunks.push(current);
      if (sentence.length > PARAGRAPH_CHUNK_LIMIT) {
        pushWords(sentence.trim());
        current = "";
      } else {
        current = sentence.trim();
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function buildBlocks(letter: CoverLetterData, draft: CoverLetterDraft): LetterBlock[] {
  const paragraphs = draftParagraphEntries(draft);
  const hasBody = Boolean(
    draft.greeting.trim() || paragraphs.some((paragraph) => paragraph.value.trim()),
  );
  if (!hasBody) return [];

  const blocks: LetterBlock[] = [{ id: "meta", kind: "meta" }];
  if (draft.greeting.trim()) blocks.push({ id: "greeting", kind: "greeting", text: draft.greeting.trim() });
  for (const paragraph of paragraphs) {
    const chunks = splitParagraph(paragraph.value);
    chunks.forEach((chunk, index) => {
      blocks.push({
        id: `paragraph-${paragraph.key}-${index}`,
        kind: "paragraph",
        text: chunk,
        paragraphKey: paragraph.key,
        lastChunk: index === chunks.length - 1,
      });
    });
  }
  if (draft.signoff.trim() || letter.personal.fullName.trim()) {
    blocks.push({ id: "signoff", kind: "signoff" });
  }
  return blocks;
}

function ContactItems({ letter }: { letter: CoverLetterData }) {
  const values = [
    letter.personal.email,
    letter.personal.phone,
    letter.personal.location,
    letter.personal.linkedin,
    letter.personal.portfolio,
  ]
    .map((value) => value.trim())
    .filter(Boolean);

  if (!values.length) {
    return <span className="cl-contact-placeholder">Add your contact details</span>;
  }
  return (
    <>
      {values.map((value) => (
        <span key={value}>{value}</span>
      ))}
    </>
  );
}

function TemplateHeader({
  letter,
  template,
}: {
  letter: CoverLetterData;
  template: CoverLetterTemplateId;
}) {
  const name = letter.personal.fullName.trim() || "Your Name";
  const role = letter.job.jobTitle.trim();

  if (template === "classic-formal") {
    return (
      <header className="cl-header cl-header-classic-formal">
        <p className="cl-cf-kicker">Cover letter</p>
        <h1>{name}</h1>
        {role ? <p className="cl-cf-role">{role}</p> : null}
        <p className="cl-cf-contact">
          <ContactItems letter={letter} />
        </p>
        <div className="cl-cf-rule" aria-hidden="true" />
      </header>
    );
  }

  if (template === "modern-header") {
    return (
      <header className="cl-header cl-header-modern-header">
        <div className="cl-mh-identity">
          <p className="cl-eyebrow cl-mh-kicker">Cover letter</p>
          <h1>{name}</h1>
          {role ? <p className="cl-mh-role">{role}</p> : null}
        </div>
        <div className="cl-mh-contact">
          <ContactItems letter={letter} />
        </div>
      </header>
    );
  }

  if (template === "executive") {
    return (
      <header className="cl-header cl-header-executive">
        <div className="cl-ex-top">
          <div className="cl-ex-monogram" aria-hidden="true">
            {getInitials(name)}
          </div>
          <div className="cl-ex-identity">
            <h1>{name}</h1>
            {role ? <p className="cl-ex-role">{role}</p> : null}
          </div>
        </div>
        <div className="cl-ex-rule" aria-hidden="true" />
        <p className="cl-ex-contact">
          <ContactItems letter={letter} />
        </p>
      </header>
    );
  }

  if (template === "minimal") {
    return (
      <header className="cl-header cl-header-minimal">
        <h1>{name}</h1>
        {role ? <p className="cl-mn-role">{role}</p> : null}
        <p className="cl-mn-contact">
          <ContactItems letter={letter} />
        </p>
      </header>
    );
  }

  if (template === "corporate") {
    return (
      <header className="cl-header cl-header-corporate">
        <div className="cl-cp-mark" aria-hidden="true">
          {getInitials(name)}
        </div>
        <div className="cl-cp-identity">
          <p className="cl-eyebrow">Cover letter</p>
          <h1>{name}</h1>
          {role ? <p className="cl-cp-role">{role}</p> : null}
        </div>
        <div className="cl-cp-contact">
          <ContactItems letter={letter} />
        </div>
      </header>
    );
  }

  if (template === "creative-accent") {
    return (
      <header className="cl-header cl-header-creative-accent">
        <div className="cl-ca-identity">
          <p className="cl-eyebrow cl-ca-kicker">Cover letter</p>
          <h1>{name}</h1>
          {role ? <p className="cl-ca-role">{role}</p> : null}
        </div>
        <div className="cl-ca-contact">
          <ContactItems letter={letter} />
        </div>
      </header>
    );
  }

  if (template === "academic") {
    return (
      <header className="cl-header cl-header-academic">
        <p className="cl-ac-kicker">Cover letter</p>
        <h1>{name}</h1>
        {role ? <p className="cl-ac-role">{role}</p> : null}
        <p className="cl-ac-contact">
          <ContactItems letter={letter} />
        </p>
        <div className="cl-ac-rule" aria-hidden="true" />
      </header>
    );
  }

  if (template === "bold-contemporary") {
    return (
      <header className="cl-header cl-header-bold">
        <div className="cl-bd-identity">
          <h1>{name}</h1>
          {role ? <p className="cl-bd-role">{role}</p> : null}
        </div>
        <div className="cl-bd-contact">
          <ContactItems letter={letter} />
        </div>
      </header>
    );
  }

  if (template === "compact") {
    return (
      <header className="cl-header cl-header-compact">
        <div className="cl-cm-identity">
          <h1>{name}</h1>
          {role ? <p className="cl-cm-role">{role}</p> : null}
        </div>
        <p className="cl-cm-contact">
          <ContactItems letter={letter} />
        </p>
      </header>
    );
  }

  if (template === "classic") {
    return (
      <header className="cl-header cl-header-classic">
        <p className="cl-classic-kicker">Cover letter</p>
        <h1>{name}</h1>
        <p className="cl-classic-contact">
          <ContactItems letter={letter} />
        </p>
        <div className="cl-classic-rule" aria-hidden="true" />
      </header>
    );
  }

  if (template === "professional") {
    return (
      <header className="cl-header cl-header-professional">
        <div className="cl-pro-masthead">
          <p className="cl-eyebrow">Cover letter</p>
          <h1>{name}</h1>
          {role ? <p className="cl-pro-role-line">Application for {role}</p> : null}
        </div>
        <div className="cl-pro-contact">
          <ContactItems letter={letter} />
        </div>
      </header>
    );
  }

  if (template === "student") {
    return (
      <header className="cl-header cl-header-student">
        <div className="cl-student-mark" aria-hidden="true">
          {getInitials(letter.personal.fullName || "Your Name")}
        </div>
        <div className="cl-student-identity">
          <p className="cl-eyebrow">Cover letter</p>
          <h1>{name}</h1>
          <p className="cl-student-contact">
            <ContactItems letter={letter} />
          </p>
        </div>
      </header>
    );
  }

  return (
    <header className="cl-header cl-header-modern">
      <div className="cl-modern-top">
        <div className="cl-modern-name">
          <p className="cl-eyebrow">Cover letter</p>
          <h1>{name}</h1>
        </div>
        <div className="cl-modern-contact">
          <ContactItems letter={letter} />
        </div>
      </div>
      <div className="cl-modern-rule" aria-hidden="true" />
    </header>
  );
}

function CreativeSidebar({
  letter,
  pageNumber,
  first,
}: {
  letter: CoverLetterData;
  pageNumber: number;
  first: boolean;
}) {
  const name = letter.personal.fullName.trim() || "Your Name";
  const contacts = [
    letter.personal.email,
    letter.personal.phone,
    letter.personal.location,
    letter.personal.linkedin,
    letter.personal.portfolio,
  ].filter(Boolean);

  if (!first) {
    return (
      <aside className="cl-creative-side cl-creative-side-continuation" aria-hidden="true">
        <div className="cl-creative-mark">{getInitials(name)}</div>
        <p className="cl-creative-eyebrow">Cover letter</p>
        <p className="cl-creative-cont-name">{name}</p>
        <span className="cl-creative-page">Page {pageNumber}</span>
      </aside>
    );
  }

  return (
    <aside className="cl-creative-side">
      <div className="cl-creative-mark">{getInitials(name)}</div>
      <p className="cl-creative-eyebrow">Cover letter</p>
      <h1>{name}</h1>
      <div className="cl-creative-contact">
        {contacts.length ? (
          contacts.map((contact) => <span key={contact}>{contact}</span>)
        ) : (
          <span className="cl-contact-placeholder">Add your contact details</span>
        )}
      </div>
      <div className="cl-creative-divider" aria-hidden="true" />
      {letter.job.jobTitle.trim() ? (
        <p className="cl-creative-role">Application for {letter.job.jobTitle.trim()}</p>
      ) : null}
      <span className="cl-creative-page">01</span>
    </aside>
  );
}

function ProfessionalSidebar({
  letter,
  pageNumber,
  first,
}: {
  letter: CoverLetterData;
  pageNumber: number;
  first: boolean;
}) {
  const name = letter.personal.fullName.trim() || "Your Name";
  const role = letter.job.jobTitle.trim();
  const date = formatLetterDate(letter.date, letter.design.dateFormat);
  const contacts = [
    letter.personal.email,
    letter.personal.phone,
    letter.personal.location,
    letter.personal.linkedin,
    letter.personal.portfolio,
  ]
    .map((value) => value.trim())
    .filter(Boolean);

  return (
    <aside className="cl-ps-side">
      <div className="cl-ps-mark" aria-hidden="true">
        {getInitials(name)}
      </div>
      <p className="cl-ps-eyebrow">{first ? "Cover letter" : "Continued"}</p>
      <h1>{name}</h1>
      {role ? <p className="cl-ps-role">{role}</p> : null}
      <div className="cl-ps-rule" aria-hidden="true" />
      <div className="cl-ps-contact">
        {contacts.length ? (
          contacts.map((contact) => <span key={contact}>{contact}</span>)
        ) : (
          <span className="cl-contact-placeholder">Add your contact details</span>
        )}
      </div>
      <p className="cl-ps-date">{date}</p>
      <span className="cl-ps-page">
        {String(pageNumber).padStart(2, "0")}
      </span>
    </aside>
  );
}

function ContinuationHeader({
  letter,
  pageNumber,
  totalPages,
}: {
  letter: CoverLetterData;
  pageNumber: number;
  totalPages: number;
}) {
  return (
    <header className="cl-continuation">
      <span className="cl-continuation-name">
        {letter.personal.fullName.trim() || "Your Name"}
      </span>
      <span className="cl-continuation-role">
        {letter.job.jobTitle.trim() || "Cover letter"}
      </span>
      <span className="cl-continuation-page">
        {pageNumber} / {totalPages}
      </span>
    </header>
  );
}

function MetaBlock({ letter }: { letter: CoverLetterData }) {
  const date = formatLetterDate(letter.date, letter.design.dateFormat);
  const recipient = recipientLines(letter);
  const role = letter.job.jobTitle.trim();
  return (
    <div className="cl-meta">
      <div className="cl-recipient">
        {recipient.map((line, index) => (
          <p key={`${line}-${index}`} className={index === 0 ? "cl-recipient-primary" : ""}>
            {line}
          </p>
        ))}
        {role ? <p className="cl-subject">Re: {role}</p> : null}
      </div>
      <p className="cl-date">{date}</p>
    </div>
  );
}

function SignoffBlock({ letter, draft }: { letter: CoverLetterData; draft: CoverLetterDraft }) {
  return (
    <div className="cl-signoff">
      <p>{draft.signoff || "Sincerely,"}</p>
      <p className="cl-signature">{letter.personal.fullName.trim() || "Your Name"}</p>
    </div>
  );
}

function BlockView({
  block,
  letter,
  draft,
}: {
  block: LetterBlock;
  letter: CoverLetterData;
  draft: CoverLetterDraft;
}) {
  if (block.kind === "meta") return <MetaBlock letter={letter} />;
  if (block.kind === "greeting") return <p className="cl-greeting">{block.text}</p>;
  if (block.kind === "paragraph") return <p className="cl-paragraph">{block.text}</p>;
  return <SignoffBlock letter={letter} draft={draft} />;
}

function EmptyLetterState() {
  return (
    <div className="cl-empty">
      <span className="cl-empty-index" aria-hidden="true">
        01
      </span>
      <p className="cl-empty-title">Your letter starts here.</p>
      <p>
        Add your name, the role, and a few background details. The preview updates as you
        type, then exports exactly as you see it.
      </p>
    </div>
  );
}

function hasLetterSidebar(template: CoverLetterTemplateId): boolean {
  return template === "creative" || template === "professional-sidebar";
}

function letterGapScale(template: CoverLetterTemplateId): number {
  return template === "compact" ? 0.72 : 1;
}

function pageStyle(letter: CoverLetterData, sidebarWidth: number): CSSProperties {
  const template = COVER_LETTER_TEMPLATE_MAP[letter.design.template];
  const margin = letter.design.pageMargin * 96;
  const fontSize = letter.design.fontSize * (96 / 72);
  return {
    width: COVER_LETTER_PAGE_WIDTH,
    height: COVER_LETTER_PAGE_HEIGHT,
    padding: margin,
    fontFamily: fontStack(letter.design.fontFamily),
    fontSize: `${fontSize}px`,
    lineHeight: letter.design.lineHeight,
    color: letter.design.textColor,
    "--cl-accent": template.accent,
    "--cl-accent-soft": template.accentSoft,
    "--cl-side-width": `${sidebarWidth}px`,
    "--cl-pad": `${margin}px`,
  } as CSSProperties;
}

function blockGap(
  block: LetterBlock,
  paragraphSpacing: number,
  fontSize: number,
  gapScale = 1,
): number {
  if (block.kind === "meta") return Math.max(14, fontSize * 1.55) * gapScale;
  if (block.kind === "greeting") return Math.max(8, fontSize * 0.7) * gapScale;
  if (block.kind === "paragraph") {
    return block.lastChunk ? paragraphSpacing * gapScale : 0;
  }
  return Math.max(10, fontSize * 0.8) * gapScale;
}

function LetterPage({
  letter,
  draft,
  blocks,
  pageNumber,
  totalPages,
  printMode = false,
}: {
  letter: CoverLetterData;
  draft: CoverLetterDraft;
  blocks: LetterBlock[];
  pageNumber: number;
  totalPages: number;
  printMode?: boolean;
}) {
  const template = letter.design.template;
  const margin = letter.design.pageMargin * 96;
  const contentWidth = COVER_LETTER_PAGE_WIDTH - margin * 2;
  const sidebarWidth = Math.min(210, Math.round(contentWidth * 0.34));
  const gapScale = letterGapScale(template);
  const fontSize = letter.design.fontSize * (96 / 72);
  const paragraphSpacing = letter.design.paragraphSpacing * (96 / 72);

  const renderedBlocks = blocks.length ? (
    blocks.map((block) => (
      <div
        key={block.id}
        className="cl-block"
        style={{ marginBottom: blockGap(block, paragraphSpacing, fontSize, gapScale) }}
      >
        <BlockView block={block} letter={letter} draft={draft} />
      </div>
    ))
  ) : (
    <EmptyLetterState />
  );

  return (
    <article
      className={`cl-page${printMode ? " cl-page-print" : ""}`}
      data-template={template}
      data-align={letter.design.alignment}
      style={pageStyle(letter, sidebarWidth)}
      aria-label={`Cover letter page ${pageNumber} of ${totalPages}`}
    >
      {template === "creative" ? (
        <div className="cl-creative-grid">
          <CreativeSidebar letter={letter} pageNumber={pageNumber} first={pageNumber === 1} />
          <div className="cl-body">{renderedBlocks}</div>
        </div>
      ) : template === "professional-sidebar" ? (
        <div className="cl-ps-grid">
          <ProfessionalSidebar letter={letter} pageNumber={pageNumber} first={pageNumber === 1} />
          <div className="cl-body cl-ps-body">{renderedBlocks}</div>
        </div>
      ) : (
        <>
          <div className="cl-header-wrap">
            {pageNumber === 1 ? (
              <TemplateHeader letter={letter} template={template} />
            ) : (
              <ContinuationHeader
                letter={letter}
                pageNumber={pageNumber}
                totalPages={totalPages}
              />
            )}
          </div>
          <div className="cl-body">{renderedBlocks}</div>
        </>
      )}
    </article>
  );
}

function sameHeights(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = Object.keys(b);
  if (keys.length !== Object.keys(a).length) return false;
  return keys.every((key) => Math.abs((a[key] ?? 0) - b[key]) < 0.5);
}

function estimateBlockHeight(block: LetterBlock, width: number, fontSize: number): number {
  if (block.kind === "meta") return 142;
  if (block.kind === "signoff") return 92;
  if (block.kind === "greeting") return fontSize * 1.7 + 14;
  const charsPerLine = Math.max(28, Math.floor(width / (fontSize * 0.49)));
  const lines = Math.max(1, Math.ceil(block.text.length / charsPerLine));
  return lines * fontSize * 1.55 + 14;
}

function paginate(
  blocks: LetterBlock[],
  heights: Record<string, number>,
  width: number,
  fontSize: number,
  firstAvailable: number,
  continuationAvailable: number,
): LetterBlock[][] {
  if (!blocks.length) return [[]];
  const pages: LetterBlock[][] = [];
  let current: LetterBlock[] = [];
  let used = 0;
  let available = firstAvailable;

  for (const block of blocks) {
    const height =
      heights[block.id] ?? estimateBlockHeight(block, width, fontSize);
    if (current.length && used + height > available) {
      if (block.kind === "signoff" && current.length > 1) {
        const moved = current.pop() as LetterBlock;
        pages.push(current);
        current = [moved];
        used = heights[moved.id] ?? estimateBlockHeight(moved, width, fontSize);
      } else {
        pages.push(current);
        current = [];
        used = 0;
      }
      available = continuationAvailable;
    }
    current.push(block);
    used += height;
  }
  if (current.length) pages.push(current);
  return pages.length ? pages : [[]];
}

export function LetterPreview({ letter, draft, onPageCount }: LetterPreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.72);
  const [mounted, setMounted] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [headerHeight, setHeaderHeight] = useState(180);
  const [continuationHeight, setContinuationHeight] = useState(42);

  const template = letter.design.template;
  const margin = letter.design.pageMargin * 96;
  const contentWidth = COVER_LETTER_PAGE_WIDTH - margin * 2;
  const sidebarWidth = Math.min(210, Math.round(contentWidth * 0.34));
  const mainWidth = contentWidth - sidebarWidth - 20;
  const hasSidebar = hasLetterSidebar(template);
  const gapScale = letterGapScale(template);
  const measureWidth = hasSidebar ? mainWidth : contentWidth;
  const fontSize = letter.design.fontSize * (96 / 72);
  const paragraphSpacing = letter.design.paragraphSpacing * (96 / 72);
  const innerHeight = COVER_LETTER_PAGE_HEIGHT - margin * 2;

  const blocks = useMemo(() => buildBlocks(letter, draft), [letter, draft]);

  useEffect(() => setMounted(true), []);

  const measureScale = useCallback(() => {
    const element = rootRef.current;
    if (!element) return;
    const available = element.clientWidth - 24;
    if (available <= 0) return;
    setScale(Math.max(0.32, Math.min(1, available / COVER_LETTER_PAGE_WIDTH)));
  }, []);

  // The preview pane is hidden on mobile until the user switches views, which does
  // not always trigger the ResizeObserver in Chromium. Re-measuring after every
  // render keeps the page fitted as soon as the pane becomes visible.
  useLayoutEffect(() => {
    measureScale();
  });

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new ResizeObserver(measureScale);
    observer.observe(element);
    window.addEventListener("resize", measureScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureScale);
    };
  }, [measureScale]);

  useLayoutEffect(() => {
    const probe = probeRef.current;
    if (!probe) return;
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const next: Record<string, number> = {};
      probe.querySelectorAll<HTMLElement>("[data-cl-block]").forEach((element) => {
        const id = element.dataset.clBlock;
        if (!id) return;
        const styles = window.getComputedStyle(element);
        const margin = Number.parseFloat(styles.marginBottom) || 0;
        next[id] = element.getBoundingClientRect().height + margin;
      });
      if (!sameHeights(heights, next)) setHeights(next);

      if (!hasSidebar) {
        const header = probe.querySelector<HTMLElement>("[data-cl-header]");
        const continuation = probe.querySelector<HTMLElement>("[data-cl-continuation]");
        const headerValue = header
          ? header.getBoundingClientRect().height +
            (Number.parseFloat(window.getComputedStyle(header).marginBottom) || 0)
          : 0;
        const continuationValue = continuation
          ? continuation.getBoundingClientRect().height +
            (Number.parseFloat(window.getComputedStyle(continuation).marginBottom) || 0)
          : 0;
        if (headerValue) setHeaderHeight(headerValue);
        if (continuationValue) setContinuationHeight(continuationValue);
      }
    };

    measure();
    const frame = window.requestAnimationFrame(measure);
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
    // The block list and geometry fully describe the measurement inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    blocks,
    measureWidth,
    hasSidebar,
    letter,
    paragraphSpacing,
    fontSize,
  ]);

  const firstAvailable = hasSidebar
    ? innerHeight
    : Math.max(160, innerHeight - headerHeight);
  const continuationAvailable = hasSidebar
    ? innerHeight
    : Math.max(160, innerHeight - continuationHeight);
  const pages = useMemo(
    () =>
      paginate(
        blocks,
        heights,
        measureWidth,
        fontSize,
        firstAvailable - 2,
        continuationAvailable - 2,
      ),
    [blocks, heights, measureWidth, fontSize, firstAvailable, continuationAvailable],
  );

  useEffect(() => {
    onPageCount?.(pages.length);
  }, [pages.length, onPageCount]);

  const scaledWidth = COVER_LETTER_PAGE_WIDTH * scale;
  const scaledHeight = COVER_LETTER_PAGE_HEIGHT * scale;

  return (
    <div ref={rootRef} className="cl-preview-root">
      <div className="cl-preview-stage" style={{ width: scaledWidth }}>
        {pages.map((pageBlocks, index) => (
          <div
            key={index}
            className="cl-page-slot"
            style={{ width: scaledWidth, height: scaledHeight }}
          >
            <div
              className="cl-page-scale"
              style={{
                width: COVER_LETTER_PAGE_WIDTH,
                height: COVER_LETTER_PAGE_HEIGHT,
                transform: `scale(${scale})`,
              }}
            >
              <LetterPage
                letter={letter}
                draft={draft}
                blocks={pageBlocks}
                pageNumber={index + 1}
                totalPages={pages.length}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="cl-probe" ref={probeRef} aria-hidden="true">
        <div
          className="cl-page cl-probe-page"
          data-template={template}
          data-align={letter.design.alignment}
          style={pageStyle(letter, sidebarWidth)}
        >
          {!hasSidebar ? (
            <>
              <div className="cl-header-wrap" data-cl-header>
                <TemplateHeader letter={letter} template={template} />
              </div>
              <div className="cl-header-wrap cl-continuation-wrap" data-cl-continuation>
                <ContinuationHeader letter={letter} pageNumber={2} totalPages={2} />
              </div>
            </>
          ) : null}
          <div className="cl-probe-body" style={{ width: measureWidth }}>
            {blocks.map((block) => (
              <div
                key={block.id}
                data-cl-block={block.id}
                className="cl-block cl-probe-block"
                style={{ marginBottom: blockGap(block, paragraphSpacing, fontSize, gapScale) }}
              >
                <BlockView block={block} letter={letter} draft={draft} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {mounted
        ? createPortal(
            <div className="cl-print-root" aria-hidden="true">
              {pages.map((pageBlocks, index) => (
                <LetterPage
                  key={`print-${index}`}
                  letter={letter}
                  draft={draft}
                  blocks={pageBlocks}
                  pageNumber={index + 1}
                  totalPages={pages.length}
                  printMode
                />
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export function LetterPreviewMeta({
  letter,
  pageCount,
}: {
  letter: CoverLetterData;
  pageCount: number;
}) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-muted">
      <span>A4</span>
      <span aria-hidden="true">·</span>
      <span>{pageCount === 1 ? "1 page" : `${pageCount} pages`}</span>
      <span aria-hidden="true">·</span>
      <span>{COVER_LETTER_TEMPLATE_MAP[letter.design.template].name}</span>
    </div>
  );
}
