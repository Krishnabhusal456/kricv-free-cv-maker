"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExampleItem {
  label: string;
  text: string;
}

export function ExamplesMenu({
  items,
  onPick,
  label = "Examples",
  title = "Start from an example",
  className,
}: {
  items: ExampleItem[];
  onPick: (text: string) => void;
  label?: string;
  title?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (!items.length) return null;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "inline-flex h-6 items-center gap-1 rounded-md border border-line bg-white px-2 text-[9.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-rust focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30",
          open && "border-line-strong text-rust",
        )}
      >
        <Sparkles className="size-2.5" strokeWidth={2} />
        {label}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={title}
          className="animate-menu-in absolute top-full right-0 z-50 mt-1.5 max-h-[340px] w-[300px] overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.28)]"
        >
          <p className="px-2 py-1.5 text-[9px] font-semibold tracking-[0.13em] text-[#64748b] uppercase">
            {title}
          </p>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                onPick(item.text);
                setOpen(false);
              }}
              className="block w-full rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[#f8fafc] focus-visible:bg-[#eff6ff] focus-visible:outline-none"
            >
              <span className="block text-[10.5px] font-semibold text-ink">{item.label}</span>
              <span className="mt-0.5 line-clamp-2 block text-[9.5px] leading-relaxed text-[#64748b]">
                {item.text}
              </span>
            </button>
          ))}
          <p className="border-t border-line px-2 pt-2 pb-1 text-[9px] leading-relaxed text-[#64748b]">
            Replace the placeholders with your own results before exporting.
          </p>
        </div>
      )}
    </div>
  );
}
