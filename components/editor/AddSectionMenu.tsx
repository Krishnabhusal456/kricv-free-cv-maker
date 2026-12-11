"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignLeft,
  Award,
  BookOpen,
  Briefcase,
  Folder,
  GraduationCap,
  Heart,
  Languages,
  Plus,
  UserRound,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ADD_SECTION_OPTIONS } from "@/lib/sections";
import type { SectionKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const OPTION_ICONS: Record<SectionKind, typeof Briefcase> = {
  experience: Briefcase,
  education: GraduationCap,
  projects: Folder,
  certifications: Award,
  awards: Award,
  volunteer: Heart,
  publications: BookOpen,
  references: UserRound,
  skills: Wrench,
  languages: Languages,
  custom: AlignLeft,
};

export function AddSectionMenu({
  onAdd,
}: {
  onAdd: (kind: SectionKind, defaultTitle?: string) => string;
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

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="h-8 border-[#cbd5e1] bg-white px-2.5"
      >
        <Plus className="size-3.5" strokeWidth={2} />
        Add section
      </Button>

      {open && (
        <div
          role="menu"
          className="animate-menu-in absolute top-full right-0 z-30 mt-2 max-h-[min(420px,70dvh)] w-[270px] overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_18px_45px_-20px_rgba(15,23,42,0.16)]"
        >
          <p className="px-2.5 pt-1 pb-1.5 text-[9.5px] font-semibold tracking-[0.13em] text-[#64748b] uppercase">
            Add a section
          </p>
          {ADD_SECTION_OPTIONS.map((option) => {
            const Icon = OPTION_ICONS[option.kind];
            return (
              <button
                key={option.key}
                type="button"
                role="menuitem"
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#f1f5f9]",
                )}
                onClick={() => {
                  const id = onAdd(option.kind, option.defaultTitle);
                  setOpen(false);
                  window.setTimeout(() => {
                    document
                      .getElementById(`editor-section-${id}`)
                      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }, 60);
                }}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-[#fbfcfe] text-rust">
                  <Icon className="size-3.5" strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-medium text-ink">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
