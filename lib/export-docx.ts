import type { Paragraph, ParagraphChild } from "docx";
import type {
  DateFormat,
  EntrySectionKind,
  ResumeDocument,
  ResumeEntry,
  SkillsSection,
  TemplateDefinition,
} from "@/lib/types";
import { filenameFor } from "@/lib/utils";
import { effectivePageMargins, formatDateRange } from "@/lib/format";
import { fontName } from "@/lib/fonts";
import { TEMPLATE_MAP } from "@/lib/constants";
import { displayUsesLevel, resolveSkillDisplay } from "@/lib/proficiency";
import {
  hasRichTextMarkup,
  parseRichText,
  type RichTextAlign,
  type RichTextBlock,
} from "@/lib/rich-text";
import {
  SECTION_PRESETS,
  isEntrySection,
  isSkillsSection,
  levelLabel,
  visibleEntries,
  visibleSkills,
} from "@/lib/sections";

function cleanColor(hex: string): string {
  return hex.replace("#", "").toUpperCase();
}

function docxAlignment(
  docx: typeof import("docx"),
  align: RichTextAlign,
): (typeof docx.AlignmentType)[keyof typeof docx.AlignmentType] {
  if (align === "center") return docx.AlignmentType.CENTER;
  if (align === "right") return docx.AlignmentType.RIGHT;
  if (align === "justify") return docx.AlignmentType.BOTH;
  return docx.AlignmentType.LEFT;
}

function richRuns(
  docx: typeof import("docx"),
  block: RichTextBlock,
  options: { baseSize: number; textColor: string; accent: string },
): ParagraphChild[] {
  const { ExternalHyperlink, TextRun } = docx;
  const children: ParagraphChild[] = [];

  block.runs.forEach((run) => {
    if (run.lineBreak) {
      children.push(
        new TextRun({ text: "", break: 1, size: options.baseSize, color: options.textColor }),
      );
      return;
    }

    const textRun = new TextRun({
      text: run.text,
      bold: run.bold || undefined,
      italics: run.italic || undefined,
      underline: run.underline || run.href ? {} : undefined,
      color: run.href ? options.accent : options.textColor,
      size: options.baseSize,
    });

    children.push(
      run.href
        ? new ExternalHyperlink({ link: run.href, children: [textRun] })
        : textRun,
    );
  });

  return children;
}

function richParagraphs(
  docx: typeof import("docx"),
  blocks: RichTextBlock[],
  options: {
    baseSize: number;
    textColor: string;
    accent: string;
    spacingAfter?: number;
    orderedCounter: { value: number };
    indentLists?: boolean;
  },
): Paragraph[] {
  const { Paragraph } = docx;
  let previousKind: RichTextBlock["kind"] | null = null;
  let listInstance = options.orderedCounter.value;

  return blocks.map((block) => {
    const kind = block.kind;
    if (kind === "ordered" && previousKind !== "ordered") {
      options.orderedCounter.value += 1;
      listInstance = options.orderedCounter.value;
    }
    previousKind = kind;

    return new Paragraph({
      alignment: docxAlignment(docx, block.align),
      bullet: kind === "bullet" ? { level: block.level } : undefined,
      numbering:
        kind === "ordered"
          ? { reference: "vitae-ordered", level: block.level, instance: listInstance }
          : undefined,
      spacing: { after: options.spacingAfter ?? 40 },
      indent:
        options.indentLists === false || kind === "paragraph"
          ? undefined
          : { left: 360 + block.level * 360, hanging: 180 },
      children: richRuns(docx, block, options),
    });
  });
}

function descriptionBlocks(value: string, legacyBullets: boolean): RichTextBlock[] {
  if (!hasRichTextMarkup(value)) {
    const lines = value
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
      .filter(Boolean);
    if (!lines.length) return [];
    return lines.map((line) => ({
      kind: legacyBullets ? ("bullet" as const) : ("paragraph" as const),
      level: 0,
      align: "left" as const,
      runs: [{ text: line }],
    }));
  }

  return parseRichText(value);
}

function makeSkillParagraphs(
  docx: typeof import("docx"),
  section: SkillsSection,
  template: TemplateDefinition,
  accent: string,
  baseSize: number,
  textColor: string,
  orderedCounter: { value: number },
): Paragraph[] {
  const { Paragraph, TextRun } = docx;
  const paragraphs: Paragraph[] = [];
  const smallSize = Math.max(16, baseSize - 2);

  visibleSkills(section).forEach((skill) => {
    const display = resolveSkillDisplay(section, skill, template);
    const showLevel = displayUsesLevel(display);
    paragraphs.push(
      new Paragraph({
        spacing: { after: 30 },
        children: [
          new TextRun({ text: skill.name.trim(), bold: true, size: baseSize, color: textColor }),
          ...(showLevel
            ? [
                new TextRun({
                  text: ` — ${levelLabel(skill.level, section.kind)}`,
                  size: smallSize,
                  color: "6B706B",
                }),
              ]
            : []),
        ],
      }),
    );

    if (skill.description.trim()) {
      paragraphs.push(
        ...richParagraphs(docx, parseRichText(skill.description), {
          baseSize: smallSize,
          textColor: "4F544F",
          accent,
          spacingAfter: 40,
          orderedCounter,
          indentLists: false,
        }),
      );
    }
  });

  return paragraphs;
}

function makeEntryParagraphs(
  docx: typeof import("docx"),
  entry: ResumeEntry,
  sectionKind: EntrySectionKind,
  accent: string,
  baseSize: number,
  textColor: string,
  orderedCounter: { value: number },
  dateFormat: DateFormat,
): Paragraph[] {
  const { Paragraph, TextRun, TabStopType, TabStopPosition } = docx;
  const dates = formatDateRange(entry.startDate, entry.endDate, dateFormat);
  const preset = SECTION_PRESETS[sectionKind];
  const paragraphs: Paragraph[] = [];

  paragraphs.push(
    new Paragraph({
      keepNext: true,
      spacing: { before: 140, after: 20 },
      tabStops: dates
        ? [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }]
        : [],
      children: [
        new TextRun({
          text: entry.title || "Untitled",
          bold: true,
          size: baseSize + 2,
          color: textColor,
        }),
        ...(dates
          ? [new TextRun({ text: `\t${dates}`, color: "6B706B", size: Math.max(16, baseSize - 2) })]
          : []),
      ],
    }),
  );

  const secondLine = [entry.subtitle, entry.location, entry.url].filter(Boolean).join(" · ");
  if (secondLine) {
    paragraphs.push(
      new Paragraph({
        keepNext: preset.bullets,
        spacing: { after: 50 },
        children: [
          new TextRun({
            text: secondLine,
            italics: true,
            color: cleanColor(accent),
            size: Math.max(16, baseSize - 2),
          }),
        ],
      }),
    );
  }

  paragraphs.push(
    ...richParagraphs(docx, descriptionBlocks(entry.description, preset.bullets), {
      baseSize,
      textColor,
      accent,
      spacingAfter: 30,
      orderedCounter,
    }),
  );

  return paragraphs;
}

export async function downloadDocx(document: ResumeDocument): Promise<void> {
  const docx = await import("docx");
  const { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } = docx;

  const design = document.design;
  const accent = cleanColor(design.accentColor);
  const textColor = cleanColor(design.textColor);
  const baseSize = Math.max(18, Math.round(design.fontSize * 1.45));
  const font = fontName(design.fontFamily);
  const margins = effectivePageMargins(document.format);
  const marginTwips = {
    top: Math.round(margins.top * 15),
    right: Math.round(margins.right * 15),
    bottom: Math.round(margins.bottom * 15),
    left: Math.round(margins.left * 15),
  };
  const sectionBefore = Math.max(80, Math.round(document.format.sectionGap * 20));
  const headingAfter = Math.max(40, Math.round(document.format.titleGap * 20));
  const pageTwips =
    document.format.pageSize === "letter"
      ? { width: 12240, height: 15840 }
      : { width: 11906, height: 16838 };
  const uppercaseHeadings = design.headingCase === "upper";
  const template = TEMPLATE_MAP[document.template];
  const orderedCounter = { value: 0 };

  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 20 },
      children: [
        new TextRun({
          text: document.personal.fullName || "Your Name",
          bold: true,
          size: Math.round(baseSize * 2),
          color: textColor,
        }),
      ],
    }),
  );

  if (document.personal.jobTitle.trim()) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: document.personal.jobTitle.trim(),
            size: Math.round(baseSize * 1.15),
            color: accent,
          }),
        ],
      }),
    );
  }

  const contact = [
    document.personal.email,
    document.personal.phone,
    document.personal.location,
    document.personal.website,
    document.personal.linkedin,
    document.personal.github,
  ].filter(Boolean);
  if (contact.length) {
    children.push(
      new Paragraph({
        spacing: { after: 180 },
        children: [
          new TextRun({
            text: contact.join("   ·   "),
            size: baseSize,
            color: "5F6460",
          }),
        ],
      }),
    );
  }

  if (document.personal.summary.trim()) {
    children.push(
      ...richParagraphs(docx, parseRichText(document.personal.summary), {
        baseSize,
        textColor,
        accent,
        spacingAfter: 60,
        orderedCounter,
      }),
    );
  }

  document.sections
    .filter((section) => section.visible)
    .forEach((section) => {
      const title = uppercaseHeadings ? section.title.toUpperCase() : section.title;

      if (isSkillsSection(section)) {
        const skills = visibleSkills(section);
        if (!skills.length) return;
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: sectionBefore, after: headingAfter },
            border: {
              bottom: { color: accent, size: 6, style: BorderStyle.SINGLE, space: 4 },
            },
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: Math.round(baseSize * 0.95),
                color: accent,
                characterSpacing: 30,
              }),
            ],
          }),
        );
        children.push(
          ...makeSkillParagraphs(
            docx,
            section,
            template,
            accent,
            baseSize,
            textColor,
            orderedCounter,
          ),
        );
        return;
      }

      if (section.kind === "custom") {
        const blocks = descriptionBlocks(section.content, true);
        if (!blocks.length) return;
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: sectionBefore, after: headingAfter },
            border: {
              bottom: { color: accent, size: 6, style: BorderStyle.SINGLE, space: 4 },
            },
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: Math.round(baseSize * 0.95),
                color: accent,
                characterSpacing: 30,
              }),
            ],
          }),
        );
        children.push(
          ...richParagraphs(docx, blocks, {
            baseSize,
            textColor,
            accent,
            spacingAfter: 40,
            orderedCounter,
          }),
        );
        return;
      }

      if (!isEntrySection(section)) return;
      const entries = visibleEntries(section);
      if (!entries.length) return;
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: { before: sectionBefore, after: headingAfter },
          border: {
            bottom: { color: accent, size: 6, style: BorderStyle.SINGLE, space: 4 },
          },
          children: [
            new TextRun({
              text: title,
              bold: true,
              size: Math.round(baseSize * 0.95),
              color: accent,
              characterSpacing: 30,
            }),
          ],
        }),
      );

      entries.forEach((entry) => {
        children.push(
          ...makeEntryParagraphs(
            docx,
            entry,
            section.kind,
            accent,
            baseSize,
            textColor,
            orderedCounter,
            document.format.dateFormat,
          ),
        );
      });
    });

  const doc = new Document({
    creator: "KriCV — Free CV Maker",
    title: `${document.personal.fullName || "My"} CV`,
    description: "Editable, ATS-friendly CV generated with KriCV",
    styles: {
      default: {
        document: {
          run: {
            font,
            size: baseSize,
            color: textColor,
          },
          paragraph: {
            spacing: { line: Math.round(design.lineHeight * 240) },
          },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: "vitae-ordered",
          levels: Array.from({ length: 5 }, (_, level) => ({
            level,
            format: docx.LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.LEFT,
          })),
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: pageTwips.width, height: pageTwips.height },
            margin: marginTwips,
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const { downloadBlob } = await import("@/lib/utils");
  downloadBlob(blob, filenameFor(document, "docx"));
}
