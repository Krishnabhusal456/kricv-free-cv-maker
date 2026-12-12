const ALLOWED_TAGS = new Set(["p", "div", "br", "strong", "em", "u", "ul", "ol", "li", "a"]);
const DROP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "link",
  "meta",
  "template",
  "noscript",
  "form",
  "input",
  "button",
  "svg",
  "math",
]);
const BLOCK_TAGS = new Set(["p", "div", "ul", "ol", "li"]);
const ALIGNMENTS = new Set(["left", "center", "right", "justify"]);
const EMAIL_PATTERN = /^[^\s@:]+@[^\s@]+\.[^\s@]+$/;

const HTML_MARKUP_RE =
  /<\/?(?:p|div|br|strong|b|em|i|u|ul|ol|li|a|span|h[1-6])\b[^>]*>/i;

export function hasRichTextMarkup(value: string): boolean {
  return HTML_MARKUP_RE.test(value);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normalizeLinkHref(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;

  if (/^mailto:/i.test(raw)) {
    const email = raw.replace(/^(?:mailto:)+/i, "").trim();
    return EMAIL_PATTERN.test(email) ? `mailto:${email}` : null;
  }

  if (EMAIL_PATTERN.test(raw)) return `mailto:${raw}`;

  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) return null;

  try {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function safeAlignment(value: string | null | undefined): string | null {
  if (!value) return null;
  const next = value.toLowerCase();
  return ALIGNMENTS.has(next) ? next : null;
}

function spanStyles(element: Element): {
  bold: boolean;
  italic: boolean;
  underline: boolean;
} {
  const style = (element as HTMLElement).style;
  const weight = (style.fontWeight || "").trim();
  const numericWeight = Number.parseInt(weight, 10);
  const bold =
    /^(bold|bolder)$/i.test(weight) ||
    (Number.isFinite(numericWeight) && numericWeight >= 600);
  const italic = /^(italic|oblique)$/i.test(style.fontStyle || "");
  const decoration = `${style.textDecoration || ""} ${style.textDecorationLine || ""}`;
  return { bold, italic, underline: /\bunderline\b/i.test(decoration) };
}

function wrapNode(document: Document, tag: string, children: Node[]): Node {
  const element = document.createElement(tag);
  children.forEach((child) => element.appendChild(child));
  return element;
}

function cleanRichNode(node: Node, document: Document): Node[] {
  if (node.nodeType === 3) {
    return [document.createTextNode(node.nodeValue ?? "")];
  }
  if (node.nodeType !== 1) return [];

  const element = node as Element;
  const rawTag = element.tagName.toLowerCase();
  if (DROP_TAGS.has(rawTag)) return [];

  const tag = rawTag === "b" ? "strong" : rawTag === "i" ? "em" : rawTag;
  const children = Array.from(element.childNodes).flatMap((child) =>
    cleanRichNode(child, document),
  );

  if (tag === "span") {
    const styles = spanStyles(element);
    let next = children;
    if (styles.bold) next = [wrapNode(document, "strong", next)];
    if (styles.italic) next = [wrapNode(document, "em", next)];
    if (styles.underline) next = [wrapNode(document, "u", next)];
    return next;
  }

  if (!ALLOWED_TAGS.has(tag)) return children;

  if (tag === "a") {
    const href = normalizeLinkHref(element.getAttribute("href") ?? "");
    if (!href) return children;
    const anchor = document.createElement("a");
    anchor.setAttribute("href", href);
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener noreferrer");
    children.forEach((child) => anchor.appendChild(child));
    return [anchor];
  }

  if (tag === "br") return [document.createElement("br")];

  const clean = document.createElement(tag);
  if (BLOCK_TAGS.has(tag)) {
    const align =
      safeAlignment(element.getAttribute("align")) ||
      safeAlignment((element as HTMLElement).style.textAlign);
    if (align) clean.setAttribute("style", `text-align: ${align}`);
  }
  children.forEach((child) => clean.appendChild(child));
  return [clean];
}

/**
 * Whitelist sanitizer for rich text. It keeps the small set of tags produced by
 * the editor toolbar, rebuilds links with safe URLs, and drops scripts, styles,
 * iframes, and event attributes entirely.
 */
export function sanitizeRichText(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined" || typeof document === "undefined") {
    return escapeHtml(richTextToPlain(html));
  }

  try {
    const parsed = new DOMParser().parseFromString(
      `<div id="vitae-rich-root">${html}</div>`,
      "text/html",
    );
    const root = parsed.getElementById("vitae-rich-root");
    if (!root) return "";
    const container = parsed.createElement("div");
    Array.from(root.childNodes)
      .flatMap((child) => cleanRichNode(child, parsed))
      .forEach((child) => container.appendChild(child));

    // Contenteditable can leave empty wrappers behind after list or alignment
    // changes; drop only truly empty blocks so preview spacing stays clean.
    container.querySelectorAll("p, div, li").forEach((element) => {
      if (element.tagName.toLowerCase() === "li") return;
      if (element.textContent?.trim()) return;
      if (element.querySelector("br, ul, ol, a, strong, em, u")) return;
      element.remove();
    });
    container.querySelectorAll("ul, ol").forEach((list) => {
      if (!list.querySelector("li")) list.remove();
    });

    return container.innerHTML;
  } catch {
    return escapeHtml(richTextToPlain(html));
  }
}

export function richTextToPlain(value: string): string {
  if (!value) return "";
  if (!hasRichTextMarkup(value)) return value;

  if (typeof DOMParser === "undefined") {
    return value
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&#39;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/\n{2,}/g, "\n")
      .trim();
  }

  const safe = sanitizeRichText(value);
  const parsed = new DOMParser().parseFromString(
    `<div id="vitae-plain-root">${safe}</div>`,
    "text/html",
  );
  const root = parsed.getElementById("vitae-plain-root");
  if (!root) return "";
  root.querySelectorAll("br").forEach((node) => {
    node.replaceWith(parsed.createTextNode("\n"));
  });
  root.querySelectorAll("p, div, li").forEach((node) => {
    node.appendChild(parsed.createTextNode("\n"));
  });
  return (root.textContent ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export function richTextPlainLength(value: string): number {
  return richTextToPlain(value).length;
}

export function plainTextToRichHtml(
  value: string,
  options: { asList?: boolean } = {},
): string {
  if (!value) return "";
  if (hasRichTextMarkup(value)) return sanitizeRichText(value);

  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  if (options.asList) {
    const items = lines
      .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
      .filter(Boolean);
    if (!items.length) return "";
    return `<ul>${items.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>`;
  }

  const paragraphs = lines.map((line) => line.trim()).filter(Boolean);
  if (!paragraphs.length) return "";
  return paragraphs.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

export type RichTextAlign = "left" | "center" | "right" | "justify";
export type RichTextBlockKind = "paragraph" | "bullet" | "ordered";

export interface RichTextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  href?: string;
  lineBreak?: boolean;
}

export interface RichTextBlock {
  kind: RichTextBlockKind;
  level: number;
  align: RichTextAlign;
  runs: RichTextRun[];
}

interface InlineStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  href?: string;
}

function elementAlignment(element: Element): RichTextAlign {
  const value =
    safeAlignment(element.getAttribute("align")) ||
    safeAlignment((element as HTMLElement).style.textAlign);
  return (value as RichTextAlign) || "left";
}

function inlineStyleFor(element: Element, inherited: InlineStyle): InlineStyle {
  const tag = element.tagName.toLowerCase();
  const next: InlineStyle = { ...inherited };
  if (tag === "strong" || tag === "b") next.bold = true;
  if (tag === "em" || tag === "i") next.italic = true;
  if (tag === "u") next.underline = true;
  if (tag === "a") {
    const href = normalizeLinkHref(element.getAttribute("href") ?? "");
    if (href) next.href = href;
  }
  if (tag === "span") {
    const styles = spanStyles(element);
    if (styles.bold) next.bold = true;
    if (styles.italic) next.italic = true;
    if (styles.underline) next.underline = true;
  }
  return next;
}

function collectInline(nodes: Node[], style: InlineStyle, runs: RichTextRun[]): void {
  nodes.forEach((node) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ");
      if (!text) return;
      runs.push({ text, ...style });
      return;
    }
    if (node.nodeType !== 1) return;

    const element = node as Element;
    const tag = element.tagName.toLowerCase();
    if (tag === "br") {
      runs.push({ text: "", ...style, lineBreak: true });
      return;
    }
    if (DROP_TAGS.has(tag)) return;
    collectInline(Array.from(element.childNodes), inlineStyleFor(element, style), runs);
  });
}

function trimRuns(runs: RichTextRun[]): RichTextRun[] {
  const next = runs.slice();
  while (next.length && !next[0].lineBreak && !next[0].text.trim()) next.shift();
  while (next.length && !next[next.length - 1].lineBreak && !next[next.length - 1].text.trim()) {
    next.pop();
  }
  if (next.length && !next[0].lineBreak) {
    next[0] = { ...next[0], text: next[0].text.replace(/^\s+/, "") };
  }
  if (next.length && !next[next.length - 1].lineBreak) {
    const last = next.length - 1;
    next[last] = { ...next[last], text: next[last].text.replace(/\s+$/, "") };
  }
  return next.filter((run) => run.lineBreak || run.text.length > 0);
}

function blockHasContent(runs: RichTextRun[]): boolean {
  return runs.some((run) => run.lineBreak || run.text.trim().length > 0);
}

function parseListElement(
  list: Element,
  level: number,
  blocks: RichTextBlock[],
): void {
  const kind: RichTextBlockKind = list.tagName.toLowerCase() === "ol" ? "ordered" : "bullet";
  Array.from(list.children).forEach((child) => {
    if (child.tagName.toLowerCase() !== "li") return;
    const inlineNodes: Node[] = [];
    const nestedLists: Element[] = [];

    Array.from(child.childNodes).forEach((node) => {
      if (node.nodeType === 1) {
        const tag = (node as Element).tagName.toLowerCase();
        if (tag === "ul" || tag === "ol") {
          nestedLists.push(node as Element);
          return;
        }
      }
      inlineNodes.push(node);
    });

    const runs: RichTextRun[] = [];
    collectInline(inlineNodes, {}, runs);
    const trimmed = trimRuns(runs);
    if (blockHasContent(trimmed)) {
      blocks.push({
        kind,
        level,
        align: elementAlignment(child),
        runs: trimmed,
      });
    }
    nestedLists.forEach((nested) => parseListElement(nested, level + 1, blocks));
  });
}

function parseBlockNodes(parent: ParentNode, level: number, blocks: RichTextBlock[]): void {
  let inlineBuffer: Node[] = [];

  const flushInline = () => {
    if (!inlineBuffer.length) return;
    const runs: RichTextRun[] = [];
    collectInline(inlineBuffer, {}, runs);
    const trimmed = trimRuns(runs);
    if (blockHasContent(trimmed)) {
      blocks.push({ kind: "paragraph", level, align: "left", runs: trimmed });
    }
    inlineBuffer = [];
  };

  Array.from(parent.childNodes).forEach((node) => {
    if (node.nodeType === 1) {
      const element = node as Element;
      const tag = element.tagName.toLowerCase();

      if (tag === "ul" || tag === "ol") {
        flushInline();
        parseListElement(element, level, blocks);
        return;
      }

      if (BLOCK_TAGS.has(tag) || /^h[1-6]$/.test(tag) || tag === "blockquote") {
        flushInline();
        const hasBlockChild = Array.from(element.children).some((child) =>
          BLOCK_TAGS.has(child.tagName.toLowerCase()),
        );
        if (hasBlockChild) {
          parseBlockNodes(element, level, blocks);
        } else {
          const runs: RichTextRun[] = [];
          collectInline(Array.from(element.childNodes), {}, runs);
          const trimmed = trimRuns(runs);
          if (blockHasContent(trimmed)) {
            blocks.push({
              kind: "paragraph",
              level,
              align: elementAlignment(element),
              runs: trimmed,
            });
          }
        }
        return;
      }

      if (tag === "br") {
        flushInline();
        return;
      }
    }

    inlineBuffer.push(node);
  });

  flushInline();
}

export function parseRichText(value: string): RichTextBlock[] {
  if (!value.trim()) return [];

  if (!hasRichTextMarkup(value)) {
    return value
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({
        kind: "paragraph" as const,
        level: 0,
        align: "left" as const,
        runs: [{ text: line }],
      }));
  }

  if (typeof DOMParser === "undefined") {
    return value
      .replace(/<\/(?:p|div|li)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({
        kind: "paragraph" as const,
        level: 0,
        align: "left" as const,
        runs: [{ text: line }],
      }));
  }

  const safe = sanitizeRichText(value);
  const parsed = new DOMParser().parseFromString(
    `<div id="vitae-docx-root">${safe}</div>`,
    "text/html",
  );
  const root = parsed.getElementById("vitae-docx-root");
  if (!root) return [];
  const blocks: RichTextBlock[] = [];
  parseBlockNodes(root, 0, blocks);
  return blocks;
}
