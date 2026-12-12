import { fontStack } from "@/lib/fonts";
import { getPageDimensions } from "@/lib/format";
import type { FontId, PageSize } from "@/lib/types";

/**
 * @page cannot read CSS variables, so one style element mirrors the page size
 * that the preview is currently showing. This keeps Ctrl+P in sync too.
 */
export function syncPrintPageSize(pageSize: PageSize = "a4"): void {
  if (typeof document === "undefined") return;
  const page = getPageDimensions(pageSize);
  const styleId = "kricv-print-page-size";
  let styleElement = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleElement) {
    styleElement = document.createElement("style");
    styleElement.id = styleId;
    document.head.appendChild(styleElement);
  }
  styleElement.textContent = `@media print { @page { size: ${page.printWidth} ${page.printHeight}; margin: 0; } }`;
}

export async function printResume(
  fontFamily?: FontId,
  pageSize: PageSize = "a4",
): Promise<void> {
  if (typeof document === "undefined") return;

  try {
    if (fontFamily) {
      const stack = fontStack(fontFamily);
      await Promise.all([
        document.fonts.load(`16px ${stack}`, "AaBbCc 0123456789"),
        document.fonts.load(`600 16px ${stack}`, "AaBbCc 0123456789"),
        document.fonts.load(`700 16px ${stack}`, "AaBbCc 0123456789"),
        document.fonts.load(`italic 16px ${stack}`, "AaBbCc 0123456789"),
      ]);
    }
    await document.fonts.ready;
  } catch {
    // Continue with the print dialog even if the font promise is unavailable.
  }

  syncPrintPageSize(pageSize);

  // Let the browser apply print layout before opening the native dialog.
  window.setTimeout(() => window.print(), 180);
}
