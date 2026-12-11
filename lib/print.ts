import { fontStack } from "@/lib/fonts";
import type { FontId } from "@/lib/types";

export async function printResume(fontFamily?: FontId): Promise<void> {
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

  // Let the browser apply print layout before opening the native dialog.
  window.setTimeout(() => window.print(), 180);
}
