import type {
  CoverLetterData,
  CoverLetterTemplateId,
} from "@/lib/cover-letter";
import { COVER_LETTER_TEMPLATE_MAP, coverLetterFilename, formatLetterDate } from "@/lib/cover-letter";
import {
  effectiveDraft,
  recipientLines,
} from "@/lib/cover-letter-writing";
import { fontName } from "@/lib/fonts";
import { downloadBlob } from "@/lib/utils";

function cleanColor(hex: string): string {
  return hex.replace("#", "").toUpperCase();
}

const PAGE_WIDTH_TWIPS = 11906;
const PAGE_HEIGHT_TWIPS = 16838;

export async function downloadCoverLetterDocx(letter: CoverLetterData): Promise<void> {
  const docx = await import("docx");
  const {
    AlignmentType,
    BorderStyle,
    Document,
    LineRuleType,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = docx;

  const design = letter.design;
  const draft = effectiveDraft(letter);
  const template = COVER_LETTER_TEMPLATE_MAP[design.template];
  const font = fontName(design.fontFamily);
  const accent = cleanColor(template.accent);
  const textColor = cleanColor(design.textColor);
  const muted = "64748B";
  const fontSize = Math.max(18, Math.round(design.fontSize * 2));
  const bodyLine = Math.max(240, Math.round(design.lineHeight * 240));
  const paragraphAfter = Math.max(0, Math.round(design.paragraphSpacing * 20));
  const marginTwips = Math.round(design.pageMargin * 1440);
  const bodyAlignment =
    design.alignment === "justify" ? AlignmentType.JUSTIFIED : AlignmentType.LEFT;

  const contact = [
    letter.personal.email,
    letter.personal.phone,
    letter.personal.location,
    letter.personal.linkedin,
    letter.personal.portfolio,
  ]
    .map((value) => value.trim())
    .filter(Boolean)
    .join("  ·  ");

  const name = letter.personal.fullName.trim() || "Your Name";
  const recipient = recipientLines(letter);
  const dateText = formatLetterDate(letter.date, design.dateFormat);

  const bodyParagraph = (value: string, after = paragraphAfter) =>
    new Paragraph({
      alignment: bodyAlignment,
      spacing: { line: bodyLine, lineRule: LineRuleType.AUTO, after },
      children: [
        new TextRun({
          text: value,
          font,
          size: fontSize,
          color: textColor,
        }),
      ],
    });

  const smallParagraph = (
    value: string,
    options?: { align?: (typeof AlignmentType)[keyof typeof AlignmentType]; color?: string },
  ) =>
    new Paragraph({
      alignment: options?.align ?? AlignmentType.LEFT,
      spacing: { line: 240, lineRule: LineRuleType.AUTO, after: 80 },
      children: [
        new TextRun({
          text: value,
          font,
          size: Math.max(16, fontSize - 3),
          color: options?.color ?? muted,
        }),
      ],
    });

  const nameParagraph = (color: string, size = 58) =>
    new Paragraph({
      spacing: { line: 240, lineRule: LineRuleType.AUTO, after: 100 },
      children: [
        new TextRun({
          text: name,
          font,
          size,
          bold: true,
          color,
        }),
      ],
    });

  const header = (): Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> => {
    if (design.template === "classic") {
      return [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: name.toUpperCase(),
              font,
              size: 52,
              bold: true,
              color: accent,
              characterSpacing: 40,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 140 },
          children: [
            new TextRun({
              text: contact,
              font,
              size: 18,
              color: muted,
            }),
          ],
        }),
        new Paragraph({
          border: {
            bottom: { color: accent, style: BorderStyle.DOUBLE, size: 6, space: 8 },
          },
          spacing: { after: 200 },
        }),
      ];
    }

    if (design.template === "professional") {
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  shading: {
                    fill: accent,
                    type: ShadingType.CLEAR,
                    color: "auto",
                  },
                  margins: { top: 260, bottom: 260, left: 280, right: 280 },
                  children: [
                    nameParagraph("FFFFFF", 54),
                    new Paragraph({
                      spacing: { after: 0 },
                      children: [
                        new TextRun({
                          text: contact,
                          font,
                          size: 18,
                          color: "E2E8F0",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { after: 240 } }),
      ];
    }

    if (design.template === "creative") {
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 36, type: WidthType.PERCENTAGE },
                  shading: {
                    fill: cleanColor(template.accentSoft),
                    type: ShadingType.CLEAR,
                    color: "auto",
                  },
                  margins: { top: 240, bottom: 240, left: 240, right: 220 },
                  children: [
                    nameParagraph(accent, 50),
                    new Paragraph({
                      spacing: { after: 0 },
                      children: [
                        new TextRun({
                          text: letter.personal.phone || letter.personal.email,
                          font,
                          size: 18,
                          color: muted,
                        }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 64, type: WidthType.PERCENTAGE },
                  margins: { top: 240, bottom: 240, left: 260, right: 260 },
                  children: [
                    new Paragraph({
                      spacing: { after: 60 },
                      children: [
                        new TextRun({
                          text: "COVER LETTER",
                          font,
                          size: 16,
                          bold: true,
                          color: accent,
                          characterSpacing: 50,
                        }),
                      ],
                    }),
                    smallParagraph(contact, { color: textColor }),
                    smallParagraph(letter.personal.linkedin || letter.personal.portfolio, {
                      color: muted,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { after: 240 } }),
      ];
    }

    if (design.template === "student") {
      return [
        new Paragraph({
          spacing: { after: 70 },
          children: [
            new TextRun({
              text: name,
              font,
              size: 54,
              bold: true,
              color: accent,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 70 },
          children: [
            new TextRun({
              text: contact,
              font,
              size: 18,
              color: textColor,
            }),
          ],
        }),
        new Paragraph({
          border: {
            bottom: { color: accent, style: BorderStyle.SINGLE, size: 12, space: 1 },
          },
          spacing: { after: 200 },
        }),
      ];
    }

    return [
      nameParagraph(accent),
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: contact,
            font,
            size: 18,
            color: muted,
          }),
        ],
      }),
      new Paragraph({
        border: {
          bottom: { color: accent, style: BorderStyle.SINGLE, size: 12, space: 1 },
        },
        spacing: { after: 220 },
      }),
    ];
  };

  const meta: Array<InstanceType<typeof Paragraph>> = [];
  if (design.template !== "student" && dateText) {
    meta.push(
      smallParagraph(dateText, {
        align: AlignmentType.RIGHT,
        color: muted,
      }),
    );
  } else if (dateText) {
    meta.push(smallParagraph(dateText, { color: muted }));
  }
  for (const line of recipient) {
    meta.push(
      new Paragraph({
        spacing: { line: 240, lineRule: LineRuleType.AUTO, after: 30 },
        children: [
          new TextRun({
            text: line,
            font,
            size: Math.max(18, fontSize - 2),
            color: textColor,
          }),
        ],
      }),
    );
  }
  meta.push(new Paragraph({ spacing: { after: 180 } }));

  const body = [
    new Paragraph({
      spacing: { line: bodyLine, lineRule: LineRuleType.AUTO, after: paragraphAfter },
      children: [
        new TextRun({
          text: draft.greeting || "Dear Hiring Manager,",
          font,
          size: fontSize,
          color: textColor,
        }),
      ],
    }),
    ...[draft.opening, draft.qualifications, draft.value, draft.closing]
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .map((paragraph) => bodyParagraph(paragraph)),
    new Paragraph({
      spacing: { line: bodyLine, lineRule: LineRuleType.AUTO, before: 120, after: 60 },
      children: [
        new TextRun({
          text: draft.signoff || "Sincerely,",
          font,
          size: fontSize,
          color: textColor,
        }),
      ],
    }),
    new Paragraph({
      spacing: { line: bodyLine, lineRule: LineRuleType.AUTO, after: 0 },
      children: [
        new TextRun({
          text: letter.personal.fullName.trim(),
          font,
          size: fontSize,
          bold: true,
          color: textColor,
        }),
      ],
    }),
  ];

  const document = new Document({
    styles: {
      default: {
        document: {
          run: {
            font,
            size: fontSize,
            color: textColor,
          },
          paragraph: {
            spacing: { line: bodyLine, lineRule: LineRuleType.AUTO },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH_TWIPS,
              height: PAGE_HEIGHT_TWIPS,
            },
            margin: {
              top: marginTwips,
              right: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
            },
          },
        },
        children: [...header(), ...meta, ...body],
      },
    ],
  });

  const blob = await Packer.toBlob(document);
  downloadBlob(blob, coverLetterFilename(letter, "docx"));
}

export function letterTemplateLabel(template: CoverLetterTemplateId): string {
  return COVER_LETTER_TEMPLATE_MAP[template].name;
}
