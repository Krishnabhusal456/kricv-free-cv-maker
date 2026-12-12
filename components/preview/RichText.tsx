import { hasRichTextMarkup, plainTextToRichHtml, richTextToPlain, sanitizeRichText } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

export function RichText({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  if (!html.trim()) return null;
  const safe = hasRichTextMarkup(html)
    ? sanitizeRichText(html)
    : plainTextToRichHtml(html, { asList: false });
  if (!richTextToPlain(safe).trim()) return null;

  return (
    <div
      className={cn("cv-rich", className)}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
