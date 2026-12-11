"use client";

import { useEffect, useState } from "react";
import {
  AlignLeft,
  Columns2,
  Image,
  LayoutGrid,
  Palette,
  RotateCcw,
  Type,
} from "lucide-react";
import { FontPicker } from "@/components/editor/FontPicker";
import { Button } from "@/components/ui/Button";
import { LIMITS, PALETTES } from "@/lib/constants";
import type { DesignSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

function SliderRow({
  label,
  value,
  displayValue,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const progress = Math.round(((value - min) / (max - min)) * 100);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-[11px] font-medium text-ink-soft">{label}</label>
        <span className="rounded-md bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475569]">
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        className="ui-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--range-fill": `${progress}%` } as React.CSSProperties}
        aria-label={label}
      />
    </div>
  );
}

function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setDraft(value.toUpperCase());
  }, [value]);

  const handleText = (next: string) => {
    setDraft(next.toUpperCase());
    const normalized = next.startsWith("#") ? next : `#${next}`;
    if (/^#[0-9a-f]{6}$/i.test(normalized)) onChange(normalized.toLowerCase());
  };

  return (
    <div>
      <label className="field-label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="color-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`Choose ${label.toLowerCase()} color`}
        />
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-[11px] text-[#64748b]">
            #
          </span>
          <input
            className="field-input h-9 min-h-0 py-1.5 pl-5 font-mono text-[11px] uppercase"
            value={draft.replace(/^#/, "")}
            maxLength={7}
            onChange={(event) => handleText(event.target.value)}
            onBlur={() => {
              if (!/^#[0-9a-f]{6}$/i.test(draft.startsWith("#") ? draft : `#${draft}`)) {
                setDraft(value.toUpperCase());
              }
            }}
            aria-label={`${label} hex value`}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 3,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  columns?: number;
}) {
  return (
    <div>
      <p className="field-label">{label}</p>
      <div
        className="grid gap-1 rounded-lg border border-line/80 bg-[#f1f5f9] p-1"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        role="group"
        aria-label={label}
      >
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={cn(
                "flex h-7 items-center justify-center rounded-md px-1 text-[10px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30",
                active
                  ? "border border-line/70 bg-white text-ink shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
                  : "border border-transparent text-muted hover:text-ink-soft",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GroupHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 border-b border-line px-4 py-3.5">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f1f5f9] text-rust">
        {icon}
      </span>
      <div>
        <h3 className="text-[12.5px] font-semibold tracking-[-0.005em]">{title}</h3>
        {description && <p className="mt-0.5 text-[10.5px] leading-snug text-muted">{description}</p>}
      </div>
    </div>
  );
}

export function DesignPanel({
  design,
  onChange,
  onReset,
}: {
  design: DesignSettings;
  onChange: (patch: Partial<DesignSettings>) => void;
  onReset: () => void;
}) {
  const paletteActive = (palette: (typeof PALETTES)[number]) =>
    palette.textColor.toLowerCase() === design.textColor.toLowerCase() &&
    palette.backgroundColor.toLowerCase() === design.backgroundColor.toLowerCase() &&
    palette.accentColor.toLowerCase() === design.accentColor.toLowerCase() &&
    palette.secondaryColor.toLowerCase() === design.secondaryColor.toLowerCase();

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Make it yours</h2>
          <p className="mt-0.5 text-[10.5px] text-muted">
            Every setting carries across all twelve templates.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-7 shrink-0 gap-1 px-2 text-[10.5px] text-muted"
        >
          <RotateCcw className="size-3" strokeWidth={1.8} />
          Reset
        </Button>
      </div>

      <div className="section-card overflow-visible">
        <GroupHeader
          icon={<Type className="size-3.5" strokeWidth={1.8} />}
          title="Typography"
          description="Choose a typeface, then fine-tune its rhythm."
        />
        <div className="space-y-4 p-4">
          <div>
            <p className="field-label">Typeface</p>
            <FontPicker
              value={design.fontFamily}
              onChange={(fontFamily) => onChange({ fontFamily })}
            />
            <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#64748b]">
              Fifteen families, applied instantly to every section, the live preview, and the
              printed PDF.
            </p>
          </div>

          <div className="h-px bg-line" />

          <div className="space-y-4">
            <SliderRow
              label="Font size"
              value={design.fontSize}
              displayValue={`${design.fontSize}px`}
              min={LIMITS.fontSize.min}
              max={LIMITS.fontSize.max}
              step={LIMITS.fontSize.step}
              onChange={(fontSize) => onChange({ fontSize })}
            />
            <SliderRow
              label="Line height"
              value={design.lineHeight}
              displayValue={design.lineHeight.toFixed(2)}
              min={LIMITS.lineHeight.min}
              max={LIMITS.lineHeight.max}
              step={LIMITS.lineHeight.step}
              onChange={(lineHeight) => onChange({ lineHeight })}
            />
            <SliderRow
              label="Letter spacing"
              value={design.letterSpacing}
              displayValue={`${design.letterSpacing.toFixed(1)}px`}
              min={LIMITS.letterSpacing.min}
              max={LIMITS.letterSpacing.max}
              step={LIMITS.letterSpacing.step}
              onChange={(letterSpacing) => onChange({ letterSpacing })}
            />
          </div>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<Palette className="size-3.5" strokeWidth={1.8} />}
          title="Colors"
          description="Start from a palette or mix your own."
        />
        <div className="space-y-4 p-4">
          <div>
            <p className="field-label">Palettes</p>
            <div className="flex flex-wrap items-start gap-x-1 gap-y-2">
              {PALETTES.map((palette) => {
                const active = paletteActive(palette);
                return (
                  <button
                    key={palette.name}
                    type="button"
                    onClick={() =>
                      onChange({
                        textColor: palette.textColor,
                        backgroundColor: palette.backgroundColor,
                        accentColor: palette.accentColor,
                        secondaryColor: palette.secondaryColor,
                      })
                    }
                    className="group flex w-[48px] flex-col items-center gap-1.5 rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
                    title={`${palette.name} palette`}
                    aria-label={`${palette.name} color palette`}
                    aria-pressed={active}
                  >
                    <span
                      className={cn(
                        "relative flex size-8 items-center justify-center rounded-full border transition-all",
                        active
                          ? "border-rust ring-2 ring-rust/20 ring-offset-2 ring-offset-white"
                          : "border-line group-hover:scale-105 group-hover:border-line-strong",
                      )}
                      style={{ backgroundColor: palette.backgroundColor }}
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: palette.accentColor }}
                      />
                      <span
                        className="absolute right-1 bottom-1 size-1.5 rounded-full"
                        style={{ backgroundColor: palette.secondaryColor }}
                      />
                    </span>
                    <span
                      className={cn(
                        "text-[8.5px] font-medium",
                        active ? "text-rust" : "text-[#64748b]",
                      )}
                    >
                      {palette.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-line" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ColorControl
              label="Text color"
              value={design.textColor}
              onChange={(textColor) => onChange({ textColor })}
            />
            <ColorControl
              label="Background"
              value={design.backgroundColor}
              onChange={(backgroundColor) => onChange({ backgroundColor })}
            />
            <ColorControl
              label="Accent"
              value={design.accentColor}
              onChange={(accentColor) => onChange({ accentColor })}
            />
            <ColorControl
              label="Secondary"
              value={design.secondaryColor}
              onChange={(secondaryColor) => onChange({ secondaryColor })}
            />
          </div>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<Columns2 className="size-3.5" strokeWidth={1.8} />}
          title="Layout & header"
          description="Override the template’s flow when you need to."
        />
        <div className="space-y-4 p-4">
          <Segmented
            label="Columns"
            value={design.layout}
            onChange={(layout) => onChange({ layout })}
            options={[
              { value: "auto", label: "Template" },
              { value: "single", label: "Single" },
              { value: "sidebar", label: "Sidebar" },
            ]}
          />
          <Segmented
            label="Header"
            value={design.headerStyle}
            onChange={(headerStyle) => onChange({ headerStyle })}
            options={[
              { value: "auto", label: "Template" },
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "banner", label: "Banner" },
            ]}
            columns={4}
          />
          <Segmented
            label="Section headings"
            value={design.headingCase}
            onChange={(headingCase) => onChange({ headingCase })}
            options={[
              { value: "upper", label: "UPPERCASE" },
              { value: "title", label: "Title case" },
            ]}
            columns={2}
          />
          <p className="flex items-start gap-1.5 rounded-lg bg-[#f8fafc] px-2.5 py-2 text-[10px] leading-relaxed text-[#64748b]">
            <AlignLeft className="mt-0.5 size-3 shrink-0 text-[#64748b]" strokeWidth={1.8} />
            Set to Template to inherit each design’s intended layout, header, and heading style.
          </p>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<Image className="size-3.5" strokeWidth={1.8} />}
          title="Photo & spacing"
          description="Make room on the page for the details that matter."
        />
        <div className="space-y-4 p-4">
          <Segmented
            label="Profile photo"
            value={design.photoPosition}
            onChange={(photoPosition) => onChange({ photoPosition })}
            options={[
              { value: "auto", label: "Template" },
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
              { value: "hidden", label: "Hidden" },
            ]}
            columns={4}
          />
          <div className="h-px bg-line" />
          <SliderRow
            label="Page margin"
            value={design.pageMargin}
            displayValue={`${design.pageMargin}px`}
            min={LIMITS.pageMargin.min}
            max={LIMITS.pageMargin.max}
            step={LIMITS.pageMargin.step}
            onChange={(pageMargin) => onChange({ pageMargin })}
          />
          <SliderRow
            label="Section spacing"
            value={design.sectionSpacing}
            displayValue={`${design.sectionSpacing}px`}
            min={LIMITS.sectionSpacing.min}
            max={LIMITS.sectionSpacing.max}
            step={LIMITS.sectionSpacing.step}
            onChange={(sectionSpacing) => onChange({ sectionSpacing })}
          />
          <SliderRow
            label="Content spacing"
            value={design.contentSpacing}
            displayValue={`${design.contentSpacing}px`}
            min={LIMITS.contentSpacing.min}
            max={LIMITS.contentSpacing.max}
            step={LIMITS.contentSpacing.step}
            onChange={(contentSpacing) => onChange({ contentSpacing })}
          />
          <div className="flex items-center gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-2 text-[10px] leading-relaxed text-[#64748b]">
            <LayoutGrid className="size-3 shrink-0 text-[#64748b]" strokeWidth={1.8} />
            Pages reflow automatically. The preview, print, and PDF all use the same page breaks.
          </div>
        </div>
      </div>
    </div>
  );
}
