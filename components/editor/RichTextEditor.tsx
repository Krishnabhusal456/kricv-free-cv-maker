"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Underline,
  Unlink,
  X,
} from "lucide-react";
import { FieldShell } from "@/components/ui/Field";
import {
  escapeHtml,
  hasRichTextMarkup,
  normalizeLinkHref,
  plainTextToRichHtml,
  richTextPlainLength,
  richTextToPlain,
  sanitizeRichText,
} from "@/lib/rich-text";
import { cn } from "@/lib/utils";

type CommandState = "bold" | "italic" | "underline" | "bullet" | "ordered" | "left" | "center" | "right" | "justify";

const COMMAND_LABELS: Record<CommandState, string> = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  bullet: "Bulleted list",
  ordered: "Numbered list",
  left: "Align left",
  center: "Align center",
  right: "Align right",
  justify: "Justify",
};

function editorHtml(value: string, asList: boolean): string {
  if (!value) return asList ? "<ul><li><br></li></ul>" : "";
  return hasRichTextMarkup(value)
    ? sanitizeRichText(value)
    : plainTextToRichHtml(value, { asList });
}

function queryState(command: string): boolean {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

function placeCaretAtEnd(element: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  const selection = window.getSelection();
  if (!selection) return;
  selection.removeAllRanges();
  selection.addRange(range);
}

function anchorFromRange(range: Range | null): HTMLAnchorElement | null {
  if (!range) return null;
  const node = range.startContainer;
  const element =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  return element?.closest("a") ?? null;
}

export function RichTextEditor({
  label,
  hint,
  placeholder,
  value,
  onChange,
  rows = 3,
  maxLength,
  asList = false,
  compact = false,
  className,
  containerClassName,
  ariaLabel,
  action,
}: {
  label?: string;
  hint?: ReactNode;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  asList?: boolean;
  compact?: boolean;
  className?: string;
  containerClassName?: string;
  ariaLabel?: string;
  action?: ReactNode;
}) {
  const editorId = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastValue = useRef<string | null>(null);
  const savedRange = useRef<Range | null>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);

  const [isEmpty, setIsEmpty] = useState(() => !richTextToPlain(value).trim());
  const [inLink, setInLink] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [active, setActive] = useState<Record<CommandState, boolean>>({
    bold: false,
    italic: false,
    underline: false,
    bullet: false,
    ordered: false,
    left: false,
    center: false,
    right: false,
    justify: false,
  });

  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (lastValue.current === value) return;
    lastValue.current = value;
    const html = editorHtml(value, asList);
    if (editor.innerHTML !== html) editor.innerHTML = html;
    setIsEmpty(!richTextToPlain(value).trim());
  }, [value, asList]);

  const syncActive = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    if (!editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return;

    setInLink(Boolean(anchorFromRange(selection.getRangeAt(0))));
    setActive({
      bold: queryState("bold"),
      italic: queryState("italic"),
      underline: queryState("underline"),
      bullet: queryState("insertUnorderedList"),
      ordered: queryState("insertOrderedList"),
      left: queryState("justifyLeft"),
      center: queryState("justifyCenter"),
      right: queryState("justifyRight"),
      justify: queryState("justifyFull"),
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", syncActive);
    return () => document.removeEventListener("selectionchange", syncActive);
  }, [syncActive]);

  useEffect(() => {
    if (!linkOpen) return;
    const timer = window.setTimeout(() => linkInputRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [linkOpen]);

  const emit = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const safe = sanitizeRichText(editor.innerHTML);
    const plain = richTextToPlain(safe).trim();
    const next = plain ? safe : "";

    if (maxLength && richTextPlainLength(next) > maxLength) {
      const restored = editorHtml(lastValue.current ?? "", asList);
      editor.innerHTML = restored;
      setIsEmpty(!richTextToPlain(restored).trim());
      placeCaretAtEnd(editor);
      return;
    }

    lastValue.current = next;
    setIsEmpty(!plain);
    onChange(next);
  }, [asList, maxLength, onChange]);

  const runCommand = useCallback(
    (command: string, commandValue?: string) => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.focus();
      try {
        document.execCommand("styleWithCSS", false, "false");
        document.execCommand("defaultParagraphSeparator", false, "p");
        document.execCommand(command, false, commandValue);
      } catch {
        // Older browsers can reject unsupported commands; the input event below
        // still keeps the stored value in sync with whatever changed.
      }
      emit();
      syncActive();
    },
    [emit, syncActive],
  );

  const openLink = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const selection = window.getSelection();
    const range =
      selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    if (!range || !editor.contains(range.commonAncestorContainer)) return;

    savedRange.current = range.cloneRange();
    setLinkValue(anchorFromRange(range)?.getAttribute("href") ?? "");
    setLinkError(null);
    setLinkOpen(true);
  }, []);

  const closeLink = useCallback(() => {
    setLinkOpen(false);
    setLinkError(null);
    editorRef.current?.focus();
  }, []);

  const applyLink = useCallback(() => {
    const href = normalizeLinkHref(linkValue);
    if (!href) {
      setLinkError("Enter a valid web address or email.");
      return;
    }
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();

    const selection = window.getSelection();
    if (
      savedRange.current &&
      selection &&
      editor.contains(savedRange.current.commonAncestorContainer)
    ) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }

    if (selection && selection.rangeCount > 0 && !selection.getRangeAt(0).collapsed) {
      document.execCommand("createLink", false, href);
      editor.querySelectorAll("a").forEach((anchor) => {
        const current = anchor.getAttribute("href");
        if (current === href || current === linkValue.trim()) {
          anchor.setAttribute("target", "_blank");
          anchor.setAttribute("rel", "noopener noreferrer");
        }
      });
    } else {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`,
      );
    }

    setLinkOpen(false);
    setLinkError(null);
    setLinkValue("");
    savedRange.current = null;
    emit();
    editor.focus();
  }, [emit, linkValue]);

  const removeLink = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (
      savedRange.current &&
      selection &&
      editor.contains(savedRange.current.commonAncestorContainer)
    ) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }
    document.execCommand("unlink");
    setLinkOpen(false);
    setLinkError(null);
    setLinkValue("");
    savedRange.current = null;
    emit();
    editor.focus();
  }, [emit]);

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");
    if (html) {
      const safe = sanitizeRichText(html);
      if (richTextToPlain(safe).trim()) {
        document.execCommand("insertHTML", false, safe);
        return;
      }
    }
    document.execCommand("insertText", false, text.replace(/\r\n?/g, "\n"));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    const key = event.key.toLowerCase();

    if (key === "k") {
      event.preventDefault();
      if (linkOpen) closeLink();
      else openLink();
      return;
    }
    if (key === "j") {
      event.preventDefault();
      runCommand("justifyFull");
      return;
    }
    if (key === "b" || key === "i" || key === "u") {
      event.preventDefault();
      runCommand(key === "b" ? "bold" : key === "i" ? "italic" : "underline");
      return;
    }
    if (event.shiftKey && event.code === "Digit7") {
      event.preventDefault();
      runCommand("insertOrderedList");
      return;
    }
    if (event.shiftKey && event.code === "Digit8") {
      event.preventDefault();
      runCommand("insertUnorderedList");
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const editor = editorRef.current;
    if (!editor) return;
    if (wrapperRef.current?.contains(event.relatedTarget as Node | null)) return;
    const stored = lastValue.current ?? value;
    const html = editorHtml(stored, asList);
    if (editor.innerHTML !== html) editor.innerHTML = html;
    setInLink(false);
  };

  const tools: Array<{
    key: CommandState;
    label: string;
    shortcut?: string;
    icon: ReactNode;
    command: string;
  }> = [
    { key: "bold", label: "Bold", shortcut: "Ctrl+B", icon: <Bold className="size-3.5" strokeWidth={2.2} />, command: "bold" },
    { key: "italic", label: "Italic", shortcut: "Ctrl+I", icon: <Italic className="size-3.5" strokeWidth={2.2} />, command: "italic" },
    { key: "underline", label: "Underline", shortcut: "Ctrl+U", icon: <Underline className="size-3.5" strokeWidth={2.2} />, command: "underline" },
    { key: "bullet", label: "Bulleted list", shortcut: "Ctrl+Shift+8", icon: <List className="size-3.5" strokeWidth={2} />, command: "insertUnorderedList" },
    { key: "ordered", label: "Numbered list", shortcut: "Ctrl+Shift+7", icon: <ListOrdered className="size-3.5" strokeWidth={2} />, command: "insertOrderedList" },
    { key: "left", label: "Align left", icon: <AlignLeft className="size-3.5" strokeWidth={2} />, command: "justifyLeft" },
    { key: "center", label: "Align center", icon: <AlignCenter className="size-3.5" strokeWidth={2} />, command: "justifyCenter" },
    { key: "right", label: "Align right", icon: <AlignRight className="size-3.5" strokeWidth={2} />, command: "justifyRight" },
    { key: "justify", label: "Justify", shortcut: "Ctrl+J", icon: <AlignJustify className="size-3.5" strokeWidth={2} />, command: "justifyFull" },
  ];

  return (
    <FieldShell
      label={label}
      hint={hint}
      htmlFor={editorId}
      className={containerClassName}
      action={action}
    >
      <div
        ref={wrapperRef}
        className={cn("rich-editor", compact && "rich-editor--compact", className)}
      >
        <div className="rich-toolbar" role="toolbar" aria-label="Text formatting">
          {tools.map((tool, index) => {
            const needsDivider = index === 3 || index === 5 || index === 9;
            return (
              <span key={tool.key} className="contents">
                {needsDivider && <span className="rich-toolbar-divider" aria-hidden="true" />}
                <button
                  type="button"
                  className="rich-tool-button"
                  aria-label={tool.label}
                  aria-pressed={active[tool.key]}
                  aria-keyshortcuts={tool.shortcut}
                  title={tool.shortcut ? `${tool.label} (${tool.shortcut})` : tool.label}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => runCommand(tool.command)}
                >
                  {tool.icon}
                </button>
              </span>
            );
          })}
          <span className="rich-toolbar-divider" aria-hidden="true" />
          <button
            type="button"
            className={cn("rich-tool-button", (linkOpen || inLink) && "is-open")}
            aria-label="Add link"
            aria-expanded={linkOpen}
            aria-keyshortcuts="Ctrl+K"
            title="Add link (Ctrl+K)"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (linkOpen) closeLink();
              else openLink();
            }}
          >
            <Link2 className="size-3.5" strokeWidth={2} />
          </button>
        </div>

        {linkOpen && (
          <div className="rich-link-bar">
            <input
              ref={linkInputRef}
              type="url"
              className="field-input h-8 min-h-0 flex-1 py-1 text-[11.5px]"
              placeholder="https://example.com or name@email.com"
              value={linkValue}
              aria-label="Link URL"
              onChange={(event) => {
                setLinkValue(event.target.value);
                setLinkError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink();
                }
                if (event.key === "Escape") {
                  event.preventDefault();
                  closeLink();
                }
              }}
            />
            <button
              type="button"
              className="rich-link-action"
              onClick={applyLink}
            >
              Apply
            </button>
            <button
              type="button"
              className="rich-link-action rich-link-action--ghost"
              onClick={removeLink}
              aria-label="Remove link"
              title="Remove link"
            >
              <Unlink className="size-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              className="rich-link-action rich-link-action--ghost"
              onClick={closeLink}
              aria-label="Cancel link"
              title="Cancel"
            >
              <X className="size-3.5" strokeWidth={2} />
            </button>
          </div>
        )}

        {linkError && (
          <p className="border-b border-[#fecaca] bg-[#fef2f2] px-2.5 py-1 text-[10px] text-[#b91c1c]">
            {linkError}
          </p>
        )}

        <div
          id={editorId}
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel ?? label ?? "Rich text"}
          tabIndex={0}
          contentEditable
          suppressContentEditableWarning
          spellCheck
          className="rich-editor-input"
          data-empty={isEmpty}
          data-list={asList ? "true" : undefined}
          data-placeholder={placeholder}
          style={{ minHeight: `${Math.max(2, rows) * 1.45 + 1.1}rem` }}
          onInput={emit}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            try {
              document.execCommand("defaultParagraphSeparator", false, "p");
              document.execCommand("styleWithCSS", false, "false");
            } catch {
              // Optional browser hints; typing still works without them.
            }
          }}
          onBlur={handleBlur}
        />
      </div>
    </FieldShell>
  );
}
