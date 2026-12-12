import type { FontDefinition, FontId } from "@/lib/types";

/**
 * The fifteen typefaces offered in the editor. Order matches the picker.
 * Office / system families use their local names first; bundled families are
 * self-hosted through Fontsource so the preview and the printed PDF match.
 */
export const FONTS: FontDefinition[] = [
  {
    id: "calibri",
    name: "Calibri",
    category: "Sans-serif",
    stack: 'Calibri, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    note: "Soft, modern Office classic",
  },
  {
    id: "arial",
    name: "Arial",
    category: "Sans-serif",
    stack: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
    note: "Clean and universally available",
  },
  {
    id: "helvetica",
    name: "Helvetica",
    category: "Sans-serif",
    stack: '"Helvetica Neue", Helvetica, Arial, "Segoe UI", sans-serif',
    note: "Swiss, neutral and precise",
  },
  {
    id: "georgia",
    name: "Georgia",
    category: "Serif",
    stack: 'Georgia, "Times New Roman", serif',
    note: "Warm, screen-friendly serif",
  },
  {
    id: "garamond",
    name: "Garamond",
    category: "Serif",
    stack: 'Garamond, "EB Garamond Variable", "EB Garamond", Georgia, serif',
    note: "Classic literary elegance",
  },
  {
    id: "cambria",
    name: "Cambria",
    category: "Serif",
    stack: 'Cambria, Georgia, "Times New Roman", serif',
    note: "Sturdy serif for long reads",
  },
  {
    id: "roboto",
    name: "Roboto",
    category: "Sans-serif",
    stack: '"Roboto Variable", Roboto, "Helvetica Neue", Arial, sans-serif',
    note: "Neutral, product-minded sans",
  },
  {
    id: "open-sans",
    name: "Open Sans",
    category: "Sans-serif",
    stack: '"Open Sans Variable", "Open Sans", "Segoe UI", sans-serif',
    note: "Friendly and highly legible",
  },
  {
    id: "lato",
    name: "Lato",
    category: "Sans-serif",
    stack: 'Lato, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    note: "Humanist, calm and clear",
  },
  {
    id: "inter",
    name: "Inter",
    category: "Sans-serif",
    stack: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif',
    note: "Crisp, UI-native neutral",
  },
  {
    id: "times-new-roman",
    name: "Times New Roman",
    category: "Serif",
    stack: '"Times New Roman", Times, "Liberation Serif", serif',
    note: "Traditional, formal authority",
  },
  {
    id: "verdana",
    name: "Verdana",
    category: "Sans-serif",
    stack: 'Verdana, Geneva, "DejaVu Sans", sans-serif',
    note: "Wide, highly legible sans",
  },
  {
    id: "trebuchet-ms",
    name: "Trebuchet MS",
    category: "Sans-serif",
    stack: '"Trebuchet MS", "Segoe UI", "Helvetica Neue", sans-serif',
    note: "Approachable, distinctive sans",
  },
  {
    id: "merriweather",
    name: "Merriweather",
    category: "Serif",
    stack: '"Merriweather Variable", Merriweather, Georgia, serif',
    note: "Editorial serif with presence",
  },
  {
    id: "montserrat",
    name: "Montserrat",
    category: "Sans-serif",
    stack: '"Montserrat Variable", Montserrat, "Helvetica Neue", Arial, sans-serif',
    note: "Geometric, confident and modern",
  },
];

export const DEFAULT_FONT_ID: FontId = "inter";

export const FONT_IDS: FontId[] = FONTS.map((font) => font.id);

export const FONT_MAP: Record<FontId, FontDefinition> = FONTS.reduce(
  (acc, font) => {
    acc[font.id] = font;
    return acc;
  },
  {} as Record<FontId, FontDefinition>,
);

/**
 * Vitae 1.0 shipped five families. Keep saved CVs loading by translating the
 * retired ids to the closest family in the new set.
 */
const LEGACY_FONT_IDS: Record<string, FontId> = {
  manrope: "lato",
  lora: "merriweather",
  fraunces: "georgia",
  jetbrains: "inter",
};

export function normalizeFontId(value: unknown): FontId {
  if (typeof value === "string") {
    if (FONT_IDS.includes(value as FontId)) return value as FontId;
    const legacy = LEGACY_FONT_IDS[value];
    if (legacy) return legacy;
  }
  return DEFAULT_FONT_ID;
}

export function fontStack(id: FontId | string): string {
  return FONT_MAP[normalizeFontId(id)].stack;
}

export function fontName(id: FontId | string): string {
  return FONT_MAP[normalizeFontId(id)].name;
}
