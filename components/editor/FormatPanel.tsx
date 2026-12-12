"use client";

import { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  CalendarDays,
  Columns3,
  GraduationCap,
  LayoutGrid,
  Link2,
  List,
  Minus,
  Plus,
  RotateCcw,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  DATE_FORMAT_OPTIONS,
  EDUCATION_LAYOUT_OPTIONS,
  EDUCATION_ORDER_OPTIONS,
  FORMAT_LIMITS,
  HEADER_ALIGN_OPTIONS,
  PAGE_SIZE_OPTIONS,
  SIDE_ALIGN_OPTIONS,
  SKILLS_CATEGORY_OPTIONS,
  SKILLS_LAYOUT_OPTIONS,
  UNIT_OPTIONS,
  dateFormatExample,
  formatDisplayValue,
  fromDisplayValue,
} from "@/lib/format";
import type {
  DateFormat,
  DisplayUnit,
  EducationOrder,
  FormatSettings,
  HeaderAlign,
  PageSize,
  SideAlign,
  SkillsCategoryLayout,
  SkillsLayout,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type NumberKind = "margin" | "gap";

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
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

function RadioSegmented<T extends string>({
  label,
  value,
  options,
  onChange,
  columns,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  columns?: number;
}) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = options.findIndex((option) => option.value === value);
    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = options.length - 1;
    }
    if (nextIndex < 0) return;
    event.preventDefault();
    onChange(options[nextIndex].value);
    const group = event.currentTarget;
    window.requestAnimationFrame(() => {
      group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex]?.focus();
    });
  };

  return (
    <div>
      <p className="field-label">{label}</p>
      <div
        className="grid gap-1 rounded-lg border border-line/80 bg-[#f1f5f9] p-1"
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
        role="radiogroup"
        aria-label={label}
        onKeyDown={handleKeyDown}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(option.value)}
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

function StepperButton({
  label,
  direction,
  disabled,
  onClick,
}: {
  label: string;
  direction: "decrease" | "increase";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "decrease" ? Minus : Plus;
  return (
    <button
      type="button"
      className="format-stepper-button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <Icon className="size-3" strokeWidth={2.2} />
    </button>
  );
}

function NumberStepper({
  id,
  label,
  value,
  kind,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  kind: NumberKind;
  min: number;
  max: number;
  step: number;
  unit: DisplayUnit;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const display = formatDisplayValue(value, kind, unit);

  useEffect(() => {
    if (!editing) setDraft(display);
  }, [display, editing]);

  const applyDraft = (raw: string) => {
    const parsed = Number(raw.replace(",", "."));
    if (!Number.isFinite(parsed)) return;
    const canonical = fromDisplayValue(parsed, kind, unit);
    const stepped = Math.round(canonical / step) * step;
    const next = Number(clampNumber(stepped, min, max).toFixed(4));
    onChange(next);
  };

  const nudge = (direction: number) => {
    const next = Number(clampNumber(value + step * direction, min, max).toFixed(4));
    onChange(next);
    setDraft(formatDisplayValue(next, kind, unit));
  };

  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="format-stepper">
        <StepperButton
          label={`Decrease ${label}`}
          direction="decrease"
          disabled={value <= min}
          onClick={() => nudge(-1)}
        />
        <div className="format-stepper-value">
          <input
            id={id}
            className="format-stepper-input"
            value={editing ? draft : display}
            inputMode="decimal"
            aria-label={`${label} (${unit})`}
            onFocus={(event) => {
              setEditing(true);
              setDraft(display);
              event.currentTarget.select();
            }}
            onChange={(event) => {
              setDraft(event.target.value);
              applyDraft(event.target.value);
            }}
            onBlur={() => {
              setEditing(false);
              setDraft(display);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                nudge(1);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                nudge(-1);
              }
            }}
          />
          <span className="format-stepper-unit">{unit}</span>
        </div>
        <StepperButton
          label={`Increase ${label}`}
          direction="increase"
          disabled={value >= max}
          onClick={() => nudge(1)}
        />
      </div>
    </div>
  );
}

function CountStepper({
  id,
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!editing) setDraft(String(value));
  }, [value, editing]);

  const applyDraft = (raw: string) => {
    if (!raw) return;
    const next = clampNumber(Math.round(Number(raw)), min, max);
    onChange(next);
  };

  const nudge = (direction: number) => {
    const next = clampNumber(value + direction, min, max);
    onChange(next);
    setDraft(String(next));
  };

  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="format-stepper">
        <StepperButton
          label={`Decrease ${label}`}
          direction="decrease"
          disabled={value <= min}
          onClick={() => nudge(-1)}
        />
        <div className="format-stepper-value">
          <input
            id={id}
            className="format-stepper-input"
            value={editing ? draft : String(value)}
            inputMode="numeric"
            aria-label={`${label} (${suffix})`}
            onFocus={(event) => {
              setEditing(true);
              setDraft(String(value));
              event.currentTarget.select();
            }}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "");
              setDraft(digits);
              applyDraft(digits);
            }}
            onBlur={() => {
              setEditing(false);
              setDraft(String(value));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                nudge(1);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                nudge(-1);
              }
            }}
          />
          <span className="format-stepper-unit">{suffix}</span>
        </div>
        <StepperButton
          label={`Increase ${label}`}
          direction="increase"
          disabled={value >= max}
          onClick={() => nudge(1)}
        />
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-3 rounded-lg border border-line/80 bg-[#fbfcfe] px-3 py-2.5 text-left transition-colors hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30"
    >
      <span className="min-w-0">
        <span className="block text-[11px] font-medium text-ink-soft">{label}</span>
        <span className="mt-0.5 block text-[9.5px] leading-snug text-muted">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative mt-0.5 flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors",
          checked ? "border-rust bg-rust" : "border-[#cbd5e1] bg-[#e2e8f0]",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 size-3 -translate-y-1/2 rounded-full bg-white shadow-sm transition-all",
            checked ? "left-[13px]" : "left-[2px]",
          )}
        />
      </span>
    </button>
  );
}

function EducationPreset({
  label,
  parts,
  active,
  onSelect,
}: {
  label: string;
  parts: Array<"institution" | "degree" | "year">;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={`Show education as ${label}`}
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "format-preset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/30",
        active && "is-active",
      )}
    >
      <span className="format-preset-thumb" aria-hidden="true">
        {parts.map((part) => (
          <span key={part} className={cn("format-preset-row", `format-preset-row--${part}`)}>
            <span className="format-preset-marker" />
            <span className="format-preset-bar" />
          </span>
        ))}
      </span>
      <span className="format-preset-label">{label}</span>
    </button>
  );
}

export function FormatControls({
  format,
  onChange,
  onReset,
}: {
  format: FormatSettings;
  onChange: (patch: Partial<FormatSettings>) => void;
  onReset: () => void;
}) {
  const marginLimits = FORMAT_LIMITS.margin;
  const headerFooterLimits = FORMAT_LIMITS.headerFooter;

  return (
    <div id="format-controls" className="scroll-mt-4 space-y-4 border-t border-line pt-5">
      <div>
        <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Format</h2>
        <p className="mt-0.5 text-[10.5px] text-muted">
          Page size, margins, spacing, dates, alignment, skills, and education.
        </p>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<LayoutGrid className="size-3.5" strokeWidth={1.8} />}
          title="Page"
          description="Choose the paper and how measurements are shown."
        />
        <div className="space-y-4 p-4">
          <RadioSegmented<PageSize>
            label="Page size"
            value={format.pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={(pageSize) => onChange({ pageSize })}
          />
          <RadioSegmented<DisplayUnit>
            label="Display unit"
            value={format.unit}
            options={UNIT_OPTIONS}
            onChange={(unit) => onChange({ unit })}
          />
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<Columns3 className="size-3.5" strokeWidth={1.8} />}
          title="Margins & padding"
          description="Fine-tune the room around and inside your content."
        />
        <div className="space-y-4 p-4">
          <NumberStepper
            id="format-header-footer"
            label="Header / footer"
            value={format.headerFooter}
            kind="margin"
            min={headerFooterLimits.min}
            max={headerFooterLimits.max}
            step={headerFooterLimits.step}
            unit={format.unit}
            onChange={(headerFooter) => onChange({ headerFooter })}
          />

          <div className="h-px bg-line" />

          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <NumberStepper
              id="format-margin-top"
              label="Top"
              value={format.marginTop}
              kind="margin"
              min={marginLimits.min}
              max={marginLimits.max}
              step={marginLimits.step}
              unit={format.unit}
              onChange={(marginTop) =>
                onChange(
                  format.linkMargins
                    ? {
                        marginTop,
                        marginBottom: marginTop,
                        marginLeft: marginTop,
                        marginRight: marginTop,
                      }
                    : { marginTop },
                )
              }
            />
            <NumberStepper
              id="format-margin-bottom"
              label="Bottom"
              value={format.marginBottom}
              kind="margin"
              min={marginLimits.min}
              max={marginLimits.max}
              step={marginLimits.step}
              unit={format.unit}
              onChange={(marginBottom) =>
                onChange(
                  format.linkMargins
                    ? {
                        marginTop: marginBottom,
                        marginBottom,
                        marginLeft: marginBottom,
                        marginRight: marginBottom,
                      }
                    : { marginBottom },
                )
              }
            />
            <NumberStepper
              id="format-margin-left"
              label="Left"
              value={format.marginLeft}
              kind="margin"
              min={marginLimits.min}
              max={marginLimits.max}
              step={marginLimits.step}
              unit={format.unit}
              onChange={(marginLeft) =>
                onChange(
                  format.linkMargins
                    ? {
                        marginTop: marginLeft,
                        marginBottom: marginLeft,
                        marginLeft,
                        marginRight: marginLeft,
                      }
                    : { marginLeft },
                )
              }
            />
            <NumberStepper
              id="format-margin-right"
              label="Right"
              value={format.marginRight}
              kind="margin"
              min={marginLimits.min}
              max={marginLimits.max}
              step={marginLimits.step}
              unit={format.unit}
              onChange={(marginRight) =>
                onChange(
                  format.linkMargins
                    ? {
                        marginTop: marginRight,
                        marginBottom: marginRight,
                        marginLeft: marginRight,
                        marginRight,
                      }
                    : { marginRight },
                )
              }
            />
          </div>

          <Toggle
            label="Link margins"
            description="Move all four page margins together."
            checked={format.linkMargins}
            onChange={(linkMargins) => {
              if (linkMargins) {
                onChange({
                  linkMargins,
                  marginTop: format.marginTop,
                  marginBottom: format.marginTop,
                  marginLeft: format.marginTop,
                  marginRight: format.marginTop,
                });
              } else {
                onChange({ linkMargins });
              }
            }}
          />

          <div className="h-px bg-line" />

          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <NumberStepper
              id="format-section-gap"
              label="Between sections"
              value={format.sectionGap}
              kind="gap"
              min={FORMAT_LIMITS.sectionGap.min}
              max={FORMAT_LIMITS.sectionGap.max}
              step={FORMAT_LIMITS.sectionGap.step}
              unit={format.unit}
              onChange={(sectionGap) => onChange({ sectionGap })}
            />
            <NumberStepper
              id="format-title-gap"
              label="Between title & content"
              value={format.titleGap}
              kind="gap"
              min={FORMAT_LIMITS.titleGap.min}
              max={FORMAT_LIMITS.titleGap.max}
              step={FORMAT_LIMITS.titleGap.step}
              unit={format.unit}
              onChange={(titleGap) => onChange({ titleGap })}
            />
            <NumberStepper
              id="format-block-gap"
              label="Between content blocks"
              value={format.blockGap}
              kind="gap"
              min={FORMAT_LIMITS.blockGap.min}
              max={FORMAT_LIMITS.blockGap.max}
              step={FORMAT_LIMITS.blockGap.step}
              unit={format.unit}
              onChange={(blockGap) => onChange({ blockGap })}
            />
            <NumberStepper
              id="format-block-padding"
              label="Inside content block"
              value={format.blockPadding}
              kind="gap"
              min={FORMAT_LIMITS.blockPadding.min}
              max={FORMAT_LIMITS.blockPadding.max}
              step={FORMAT_LIMITS.blockPadding.step}
              unit={format.unit}
              onChange={(blockPadding) => onChange({ blockPadding })}
            />
          </div>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<CalendarDays className="size-3.5" strokeWidth={1.8} />}
          title="Dates"
          description="One format for every date range in the CV."
        />
        <div className="space-y-3 p-4">
          <div>
            <label className="field-label" htmlFor="format-date-format">
              Date format
            </label>
            <select
              id="format-date-format"
              className="field-input h-9 min-h-0 py-1.5 text-[11px]"
              value={format.dateFormat}
              onChange={(event) => onChange({ dateFormat: event.target.value as DateFormat })}
              aria-label="Date format"
            >
              {DATE_FORMAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <p className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fafc] px-2.5 py-2 text-[10px] text-muted">
            <span>Preview</span>
            <span className="font-mono text-[10.5px] font-medium text-ink-soft">
              {dateFormatExample(format.dateFormat)}
            </span>
          </p>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<Type className="size-3.5" strokeWidth={1.8} />}
          title="Alignment"
          description="Align the header and the supporting details."
        />
        <div className="space-y-4 p-4">
          <RadioSegmented<HeaderAlign>
            label="Header"
            value={format.headerAlign}
            options={HEADER_ALIGN_OPTIONS.map((option) => ({
              ...option,
              label:
                option.value === "left"
                  ? "Left"
                  : option.value === "center"
                    ? "Center"
                    : "Right",
            }))}
            onChange={(headerAlign) => onChange({ headerAlign })}
          />
          <div className="grid grid-cols-2 gap-3">
            <RadioSegmented<SideAlign>
              label="Date"
              value={format.dateAlign}
              options={SIDE_ALIGN_OPTIONS}
              onChange={(dateAlign) => onChange({ dateAlign })}
            />
            <RadioSegmented<SideAlign>
              label="Location"
              value={format.locationAlign}
              options={SIDE_ALIGN_OPTIONS}
              onChange={(locationAlign) => onChange({ locationAlign })}
            />
          </div>
          <Toggle
            label="Show bullet prefix"
            description="Keep the accent marker before each bullet."
            checked={format.bulletPrefix}
            onChange={(bulletPrefix) => onChange({ bulletPrefix })}
          />
          <div className="grid grid-cols-3 gap-1.5 text-[9px] text-muted">
            <span className="flex items-center justify-center gap-1 rounded-md bg-[#f8fafc] px-1.5 py-1.5">
              <AlignLeft className="size-2.5" strokeWidth={1.9} /> Header
            </span>
            <span className="flex items-center justify-center gap-1 rounded-md bg-[#f8fafc] px-1.5 py-1.5">
              <AlignCenter className="size-2.5" strokeWidth={1.9} /> Center
            </span>
            <span className="flex items-center justify-center gap-1 rounded-md bg-[#f8fafc] px-1.5 py-1.5">
              <AlignRight className="size-2.5" strokeWidth={1.9} /> Right
            </span>
          </div>
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<List className="size-3.5" strokeWidth={1.8} />}
          title="Skills"
          description="Present skills in a line, a grid, or grouped by category."
        />
        <div className="space-y-4 p-4">
          <RadioSegmented<SkillsLayout>
            label="Skills"
            value={format.skillsLayout}
            options={SKILLS_LAYOUT_OPTIONS}
            onChange={(skillsLayout) => onChange({ skillsLayout })}
          />
          {format.skillsLayout === "columns" && (
            <CountStepper
              id="format-skill-columns"
              label="Columns"
              value={format.skillColumns}
              min={FORMAT_LIMITS.skillColumns.min}
              max={FORMAT_LIMITS.skillColumns.max}
              suffix="cols"
              onChange={(skillColumns) => onChange({ skillColumns })}
            />
          )}
          <div className="h-px bg-line" />
          <RadioSegmented<SkillsCategoryLayout>
            label="Categorized"
            value={format.skillsCategoryLayout}
            options={SKILLS_CATEGORY_OPTIONS}
            onChange={(skillsCategoryLayout) => onChange({ skillsCategoryLayout })}
          />
          {format.skillsCategoryLayout === "category-columns" && (
            <CountStepper
              id="format-skill-category-columns"
              label="Category columns"
              value={format.skillCategoryColumns}
              min={FORMAT_LIMITS.skillCategoryColumns.min}
              max={FORMAT_LIMITS.skillCategoryColumns.max}
              suffix="cols"
              onChange={(skillCategoryColumns) => onChange({ skillCategoryColumns })}
            />
          )}
        </div>
      </div>

      <div className="section-card">
        <GroupHeader
          icon={<GraduationCap className="size-3.5" strokeWidth={1.8} />}
          title="Education"
          description="Choose which field leads and how the entry reads."
        />
        <div className="space-y-4 p-4">
          <div>
            <p className="field-label">Show by</p>
            <div
              className="format-preset-grid"
              role="radiogroup"
              aria-label="Education show by"
              onKeyDown={(event) => {
                const currentIndex = EDUCATION_ORDER_OPTIONS.findIndex(
                  (option) => option.value === format.educationOrder,
                );
                let nextIndex = -1;
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  nextIndex = (currentIndex + 1) % EDUCATION_ORDER_OPTIONS.length;
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  nextIndex =
                    (currentIndex - 1 + EDUCATION_ORDER_OPTIONS.length) %
                    EDUCATION_ORDER_OPTIONS.length;
                } else if (event.key === "Home") {
                  nextIndex = 0;
                } else if (event.key === "End") {
                  nextIndex = EDUCATION_ORDER_OPTIONS.length - 1;
                }
                if (nextIndex < 0) return;
                event.preventDefault();
                onChange({ educationOrder: EDUCATION_ORDER_OPTIONS[nextIndex].value });
                const group = event.currentTarget;
                window.requestAnimationFrame(() => {
                  group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex]?.focus();
                });
              }}
            >
              {EDUCATION_ORDER_OPTIONS.map((option) => (
                <EducationPreset
                  key={option.value}
                  label={option.label}
                  parts={option.parts}
                  active={format.educationOrder === option.value}
                  onSelect={() => onChange({ educationOrder: option.value as EducationOrder })}
                />
              ))}
            </div>
          </div>
          <RadioSegmented
            label="Layout"
            value={format.educationLayout}
            options={EDUCATION_LAYOUT_OPTIONS}
            onChange={(educationLayout) => onChange({ educationLayout })}
          />
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line/80 bg-[#f8fafc] px-3 py-2.5 text-[10px] leading-relaxed text-muted">
        <Link2 className="mt-0.5 size-3 shrink-0 text-[#64748b]" strokeWidth={1.9} />
        Format settings are saved in this browser and stay in sync with the print and PDF layout.
      </div>

      <Button
        variant="ghost"
        onClick={onReset}
        className="h-8 w-full gap-1.5 px-2.5 text-[11px] text-muted"
      >
        <RotateCcw className="size-3" strokeWidth={1.9} />
        Reset format to defaults
      </Button>
    </div>
  );
}
