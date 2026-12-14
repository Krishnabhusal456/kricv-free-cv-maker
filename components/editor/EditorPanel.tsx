"use client";

import { useEffect, useRef } from "react";
import { FileText, LayoutTemplate, SlidersHorizontal } from "lucide-react";
import { ContentPanel } from "@/components/editor/ContentPanel";
import { DesignPanel } from "@/components/editor/DesignPanel";
import { TemplatesPanel } from "@/components/editor/TemplatesPanel";
import type { EditorActions, EditorTab, MobileView } from "@/components/editor/types";
import type { RewriteTarget } from "@/lib/ai-rewrite";
import type { FormatSettings, ResumeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

const TABS: Array<{ id: EditorTab; label: string; icon: typeof FileText }> = [
  { id: "content", label: "Content", icon: FileText },
  { id: "design", label: "Design", icon: SlidersHorizontal },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
];

export function EditorPanel({
  document,
  recordId,
  actions,
  activeTab,
  onTabChange,
  mobileView,
  onRemoveSection,
  onAddKeywords,
  onOpenRewrite,
  onFormatChange,
  onFormatReset,
}: {
  document: ResumeDocument;
  recordId: string;
  actions: EditorActions;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  mobileView: MobileView;
  onRemoveSection: (sectionId: string) => void;
  onAddKeywords: (keywords: string[]) => void;
  onOpenRewrite: (target?: RewriteTarget) => void;
  onFormatChange: (patch: Partial<FormatSettings>) => void;
  onFormatReset: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [activeTab]);

  return (
    <aside
      className={cn(
        "no-print h-full w-full shrink-0 flex-col border-r border-line bg-shell lg:flex lg:w-[420px] xl:w-[450px]",
        mobileView === "preview" ? "hidden" : "flex",
      )}
      aria-label="Resume editor"
    >
      <div className="shrink-0 border-b border-line px-4 pt-4 pb-3">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.16em] text-[#64748b] uppercase">
              Free CV builder
            </p>
            <h1 className="mt-1 font-display text-[20px] leading-none font-bold tracking-[-0.03em]">
              Build your CV
            </h1>
          </div>
          <span className="rounded-full border border-line bg-white px-2 py-1 text-[9px] font-medium text-muted">
            {document.format.pageSize === "letter" ? "Letter" : "A4"} · 1 page+
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-1 rounded-[10px] border border-line/80 bg-[#f1f5f9] p-1"
          role="tablist"
          aria-label="Editor sections"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`editor-panel-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "flex h-8 items-center justify-center gap-1.5 rounded-md text-[10.5px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30",
                  active
                    ? "border border-line/70 bg-white text-ink shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
                    : "border border-transparent text-[#475569] hover:text-ink-soft",
                )}
              >
                <Icon className="size-3.5" strokeWidth={1.9} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div
          id={`editor-panel-${activeTab}`}
          role="tabpanel"
          aria-label={`${activeTab} panel`}
        >
          {activeTab === "content" && (
            <ContentPanel
              document={document}
              recordId={recordId}
              actions={actions}
              onRemoveSection={onRemoveSection}
              onAddKeywords={onAddKeywords}
              onOpenRewrite={onOpenRewrite}
            />
          )}
          {activeTab === "design" && (
            <DesignPanel
              design={document.design}
              onChange={actions.onUpdateDesign}
              onReset={actions.onResetDesign}
              format={document.format}
              onFormatChange={onFormatChange}
              onFormatReset={onFormatReset}
            />
          )}
          {activeTab === "templates" && (
            <TemplatesPanel
              document={document}
              selected={document.template}
              onSelect={actions.onSetTemplate}
            />
          )}
        </div>
      </div>
    </aside>
  );
}
