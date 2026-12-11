"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { DEFAULT_FONT_ID, FONTS, FONT_MAP } from "@/lib/fonts";
import type { FontId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FontPicker({
  value,
  onChange,
}: {
  value: FontId;
  onChange: (font: FontId) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rawId = useId();
  const baseId = rawId.replace(/:/g, "");

  const selectedIndex = Math.max(
    0,
    FONTS.findIndex((font) => font.id === value),
  );
  const selected = FONT_MAP[value] ?? FONT_MAP[DEFAULT_FONT_ID];
  const defaultFont = FONT_MAP[DEFAULT_FONT_ID];

  useEffect(() => {
    if (!open) return;
    const option = optionRefs.current[activeIndex];
    option?.focus();
    option?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [open]);

  const openList = (index = selectedIndex) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const closeList = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const choose = (font: FontId) => {
    onChange(font);
    closeList(true);
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % FONTS.length);
        return;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + FONTS.length) % FONTS.length);
        return;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        return;
      case "End":
        event.preventDefault();
        setActiveIndex(FONTS.length - 1);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(FONTS[activeIndex].id);
        return;
      case "Escape":
        event.preventDefault();
        closeList(true);
        return;
      case "Tab":
        setOpen(false);
        return;
      default: {
        if (event.key.length !== 1 || !/\S/.test(event.key)) return;
        const letter = event.key.toLowerCase();
        for (let offset = 1; offset <= FONTS.length; offset += 1) {
          const index = (activeIndex + offset) % FONTS.length;
          if (FONTS[index].name.toLowerCase().startsWith(letter)) {
            event.preventDefault();
            setActiveIndex(index);
            return;
          }
        }
      }
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (open) closeList();
          else openList();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openList(
              event.key === "ArrowDown"
                ? Math.min(FONTS.length - 1, selectedIndex + 1)
                : Math.max(0, selectedIndex - 1),
            );
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${baseId}-listbox`}
        data-font-trigger={value}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl border bg-white px-2.5 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30",
          open
            ? "border-rust/40 shadow-[0_0_0_3px_rgba(37,99,235,0.09)]"
            : "border-line hover:border-line-strong",
        )}
      >
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-[16px] leading-none text-ink"
          style={{ fontFamily: selected.stack }}
          aria-hidden="true"
        >
          Aa
        </span>
        <span className="min-w-0 flex-1">
          <span
            data-font-selected={selected.id}
            className="block truncate text-[13px] leading-tight font-medium text-ink"
            style={{ fontFamily: selected.stack }}
          >
            {selected.name}
          </span>
          <span className="mt-0.5 flex items-center gap-1 truncate text-[9.5px] text-[#64748b]">
            <span className="truncate">{selected.note}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">
              {selected.category === "Sans-serif" ? "Sans" : "Serif"}
            </span>
            {selected.id === DEFAULT_FONT_ID && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 text-[#2563eb]">Default</span>
              </>
            )}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[#64748b] transition-transform",
            open && "rotate-180 text-rust",
          )}
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="animate-menu-in absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-line bg-white shadow-[0_18px_45px_-20px_rgba(15,23,42,0.16)]">
          <div className="flex items-center justify-between border-b border-line bg-[#f8fafc] px-3 py-2">
            <p className="text-[9px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
              Typeface
            </p>
            <span className="text-[9px] text-[#64748b]">{FONTS.length} families</span>
          </div>
          <div
            id={`${baseId}-listbox`}
            role="listbox"
            aria-label="Choose a typeface"
            data-font-listbox
            className="max-h-[min(340px,50dvh)] overflow-y-auto p-1.5"
            onKeyDown={handleListKeyDown}
          >
            {FONTS.map((font, index) => {
              const isSelected = font.id === value;
              const isActive = index === activeIndex;
              return (
                <button
                  key={font.id}
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  id={`${baseId}-option-${font.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-font-id={font.id}
                  tabIndex={-1}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(font.id)}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left outline-none transition-colors",
                    isSelected
                      ? "bg-rust-soft"
                      : isActive
                        ? "bg-[#eff6ff]"
                        : "hover:bg-[#f8fafc]",
                    isActive && "ring-1 ring-rust/15 ring-inset",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-md border text-[15px] leading-none transition-colors",
                      isSelected
                        ? "border-rust/30 bg-white text-rust"
                        : "border-line bg-[#fbfcfe] text-ink",
                    )}
                    style={{ fontFamily: font.stack }}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span
                        data-font-name={font.id}
                        className={cn(
                          "truncate text-[13.5px] leading-tight text-ink",
                          isSelected && "text-rust-dark",
                        )}
                        style={{ fontFamily: font.stack }}
                      >
                        {font.name}
                      </span>
                      {font.id === DEFAULT_FONT_ID && (
                        <span className="shrink-0 rounded border border-[#cbd5e1] bg-white px-1 py-px text-[7.5px] leading-none font-semibold tracking-[0.08em] text-[#64748b] uppercase">
                          Default
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[9.5px] leading-tight text-[#64748b]">
                      {font.note}
                    </span>
                  </span>
                  <span className="ml-auto flex shrink-0 items-center gap-1.5">
                    <span className="hidden text-[8px] tracking-[0.08em] text-[#64748b] uppercase sm:block">
                      {font.category === "Sans-serif" ? "Sans" : "Serif"}
                    </span>
                    <Check
                      className={cn(
                        "size-3.5 text-rust transition-opacity",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-line bg-[#f8fafc] px-3 py-2">
            <span className="text-[9px] leading-snug text-[#64748b]">
              Bundled web fonts print exactly as shown.
            </span>
            {value !== DEFAULT_FONT_ID && (
              <button
                type="button"
                onClick={() => choose(DEFAULT_FONT_ID)}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9.5px] font-medium text-muted transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/25"
              >
                <RotateCcw className="size-2.5" strokeWidth={2} aria-hidden="true" />
                Use {defaultFont.name}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
