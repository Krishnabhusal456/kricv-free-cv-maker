"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  AlignJustify,
  AlignLeft,
  CalendarDays,
  Check,
  Eye,
  LayoutGrid,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Type,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TemplateThumb } from "@/components/cover-letter/TemplateThumb";
import { LetterPreview } from "@/components/cover-letter/LetterPreview";
import {
  COVER_LETTER_DATE_FORMATS,
  COVER_LETTER_FONT_IDS,
  COVER_LETTER_TEMPLATE_CATEGORIES,
  COVER_LETTER_TEMPLATE_MAP,
  COVER_LETTER_TEMPLATES,
  DEFAULT_LETTER_DESIGN,
  formatDateExample,
  type CoverLetterData,
  type CoverLetterDesign,
  type CoverLetterDraft,
  type CoverLetterTemplateCategory,
  type CoverLetterTemplateId,
} from "@/lib/cover-letter";
import { FONT_MAP } from "@/lib/fonts";
import { cn } from "@/lib/utils";

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: typeof Type;
  title: string;
  description?: string;
}) {
  const Icon = icon;
  return (
    <div className="cl-design-heading">
      <span>
        <Icon className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <div>
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  );
}

function RangeRow({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
  ariaLabel,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="cl-range-row">
      <span className="cl-range-label">
        <span>{label}</span>
        <span className="cl-range-value">{display}</span>
      </span>
      <input
        type="range"
        className="ui-range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--range-fill": `${Math.max(0, Math.min(100, fill))}%` } as CSSProperties}
      />
    </label>
  );
}

function TemplateThumbFrame({
  id,
  className,
}: {
  id: CoverLetterTemplateId;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = frameRef.current;
    if (!element) return;

    const update = () => {
      const width = element.clientWidth;
      if (width > 0) setScale(width / 54.4);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className={cn("cl-thumb-frame", className)}>
      <div className="cl-thumb-frame-inner" style={{ transform: `scale(${scale})` }}>
        <TemplateThumb id={id} />
      </div>
    </div>
  );
}

function TemplateGalleryCard({
  id,
  active,
  onPreview,
  onSelect,
}: {
  id: CoverLetterTemplateId;
  active: boolean;
  onPreview: (id: CoverLetterTemplateId) => void;
  onSelect: (id: CoverLetterTemplateId) => void;
}) {
  const template = COVER_LETTER_TEMPLATE_MAP[id];
  return (
    <article className={cn("cl-gallery-card", active && "is-active")}>
      <button
        type="button"
        className="cl-gallery-visual"
        onClick={() => onPreview(id)}
        aria-label={`Preview the ${template.name} template`}
      >
        <TemplateThumbFrame id={id} />
        <span className="cl-gallery-category">{template.category}</span>
        {active ? (
          <span className="cl-gallery-used">
            <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
            Selected
          </span>
        ) : null}
      </button>

      <div className="cl-gallery-body">
        <h4>{template.name}</h4>
        <p>{template.description}</p>
        <div className="cl-gallery-actions">
          <button
            type="button"
            className="cl-gallery-ghost"
            onClick={() => onPreview(id)}
          >
            <Eye className="size-3" strokeWidth={2} aria-hidden="true" />
            Preview
          </button>
          <button
            type="button"
            className="cl-gallery-select"
            onClick={() => onSelect(id)}
            disabled={active}
          >
            {active ? (
              <>
                <Check className="size-3" strokeWidth={2.6} aria-hidden="true" />
                Selected
              </>
            ) : (
              "Select"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function TemplateGalleryDialog({
  open,
  selected,
  onClose,
  onPreview,
  onSelect,
}: {
  open: boolean;
  selected: CoverLetterTemplateId;
  onClose: () => void;
  onPreview: (id: CoverLetterTemplateId) => void;
  onSelect: (id: CoverLetterTemplateId) => void;
}) {
  const [category, setCategory] = useState<CoverLetterTemplateCategory | "All">("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return COVER_LETTER_TEMPLATES.filter((template) => {
      if (category !== "All" && template.category !== category) return false;
      if (!search) return true;
      return `${template.name} ${template.category} ${template.description}`
        .toLowerCase()
        .includes(search);
    });
  }, [category, query]);

  const filters: Array<CoverLetterTemplateCategory | "All"> = ["All", ...COVER_LETTER_TEMPLATE_CATEGORIES];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cover letter templates"
      description={`${COVER_LETTER_TEMPLATES.length} complete layouts. Your words, dates, and design settings stay exactly as they are when you switch.`}
      icon={<LayoutGrid className="size-[18px]" strokeWidth={1.8} />}
      panelStyle={{ maxWidth: "78rem" }}
    >
      <div className="cl-gallery">
        <div className="cl-gallery-toolbar">
          <div className="cl-gallery-search">
            <Search className="size-3.5" strokeWidth={2} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates by name or category"
              aria-label="Search cover letter templates"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear template search"
              >
                <X className="size-3" strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="cl-gallery-filters" role="group" aria-label="Filter templates by category">
            {filters.map((item) => {
              const active = item === category;
              const count =
                item === "All"
                  ? COVER_LETTER_TEMPLATES.length
                  : COVER_LETTER_TEMPLATES.filter(
                      (template) => template.category === item,
                    ).length;
              if (item !== "All" && count === 0) return null;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={active}
                  className={cn(active && "is-active")}
                >
                  {item}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="cl-gallery-summary">
          <p>
            Showing <strong>{filtered.length}</strong> of {COVER_LETTER_TEMPLATES.length}
          </p>
          {query || category !== "All" ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset filters
            </button>
          ) : (
            <p className="cl-gallery-hint">Choose Preview to inspect a layout before selecting it.</p>
          )}
        </div>

        {filtered.length ? (
          <div className="cl-gallery-grid">
            {filtered.map((template) => (
              <TemplateGalleryCard
                key={template.id}
                id={template.id}
                active={template.id === selected}
                onPreview={onPreview}
                onSelect={onSelect}
              />
            ))}
          </div>
        ) : (
          <div className="cl-gallery-empty">
            <Search className="size-4" strokeWidth={1.8} aria-hidden="true" />
            <p>No templates match that search.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Show every template
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function TemplatePreviewDialog({
  templateId,
  letter,
  draft,
  onClose,
  onSelect,
}: {
  templateId: CoverLetterTemplateId | null;
  letter: CoverLetterData;
  draft: CoverLetterDraft;
  onClose: () => void;
  onSelect: (id: CoverLetterTemplateId) => void;
}) {
  const template = templateId ? COVER_LETTER_TEMPLATE_MAP[templateId] : null;
  const previewLetter = useMemo<CoverLetterData | null>(
    () =>
      template
        ? { ...letter, design: { ...letter.design, template: template.id } }
        : null,
    [letter, template],
  );

  return (
    <Modal
      open={Boolean(template && previewLetter)}
      onClose={onClose}
      title={template ? `${template.name} preview` : "Template preview"}
      description={
        template
          ? `${template.category} · Live preview with this letter's content. Nothing changes until you select it.`
          : undefined
      }
      icon={<Eye className="size-[18px]" strokeWidth={1.8} />}
      panelStyle={{ maxWidth: "72rem" }}
      footer={
        template ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => onSelect(template.id)}>
              <Check className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              Use {template.name}
            </Button>
          </>
        ) : null
      }
    >
      {template && previewLetter ? (
        <div className="cl-letter-preview-modal">
          <div className="cl-letter-preview-modal-bar">
            <span>{template.category}</span>
            <p>{template.description}</p>
          </div>
          <div className="cl-letter-preview-modal-stage">
            <LetterPreview letter={previewLetter} draft={draft} />
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export function CoverLetterDesignPanel({
  letter,
  draft,
  onChange,
  onTemplateChange,
  onReset,
  className,
}: {
  letter: CoverLetterData;
  draft: CoverLetterDraft;
  onChange: (patch: Partial<CoverLetterDesign>) => void;
  onTemplateChange: (template: CoverLetterTemplateId) => void;
  onReset: () => void;
  className?: string;
}) {
  const design = letter.design;
  const dateExample = formatDateExample(letter.date, design.dateFormat);
  const selectedTemplate = COVER_LETTER_TEMPLATE_MAP[design.template];
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [previewId, setPreviewId] = useState<CoverLetterTemplateId | null>(null);

  const openPreview = (template: CoverLetterTemplateId) => {
    setGalleryOpen(false);
    setPreviewId(template);
  };

  const selectTemplate = (template: CoverLetterTemplateId) => {
    onTemplateChange(template);
    setPreviewId(null);
    setGalleryOpen(false);
  };

  return (
    <div className={cn("cl-design-panel", className)}>
      <div className="cl-design-intro">
        <p className="cl-eyebrow">Design</p>
        <h2>Template &amp; typography</h2>
        <p>Switch layouts without losing a word. Every option prints with the letter.</p>
      </div>

      <section className="cl-design-section" aria-labelledby="cl-template-title">
        <SectionHeading
          icon={Palette}
          title="Template"
          description={`${COVER_LETTER_TEMPLATES.length} complete layouts, not colour swaps.`}
        />

        <div className="cl-template-current">
          <TemplateThumbFrame
            id={selectedTemplate.id}
            className="cl-template-current-thumb"
          />
          <div className="cl-template-current-info">
            <span className="cl-template-category">{selectedTemplate.category}</span>
            <h3>{selectedTemplate.name}</h3>
            <p>{selectedTemplate.description}</p>
            <div className="cl-template-current-actions">
              <button
                type="button"
                className="cl-template-preview-action"
                onClick={() => openPreview(selectedTemplate.id)}
              >
                <Eye className="size-3" strokeWidth={2} aria-hidden="true" />
                Preview
              </button>
              <button
                type="button"
                className="cl-template-browse-action"
                onClick={() => setGalleryOpen(true)}
              >
                <LayoutGrid className="size-3" strokeWidth={2} aria-hidden="true" />
                Browse all
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="cl-design-section" aria-labelledby="cl-type-title">
        <SectionHeading icon={Type} title="Typography" />
        <div className="cl-design-fields">
          <label className="cl-select-row">
            <span>Font family</span>
            <select
              className="field-input h-9 min-h-0 py-1.5 text-[12px]"
              value={design.fontFamily}
              onChange={(event) =>
                onChange({ fontFamily: event.target.value as CoverLetterDesign["fontFamily"] })
              }
              aria-label="Font family"
            >
              {COVER_LETTER_FONT_IDS.map((id) => (
                <option key={id} value={id}>
                  {FONT_MAP[id].name}
                </option>
              ))}
            </select>
          </label>

          <RangeRow
            label="Font size"
            value={design.fontSize}
            display={`${design.fontSize.toFixed(1)} pt`}
            min={9}
            max={13}
            step={0.5}
            onChange={(value) => onChange({ fontSize: value })}
            ariaLabel="Font size in points"
          />
          <RangeRow
            label="Line spacing"
            value={design.lineHeight}
            display={design.lineHeight.toFixed(2)}
            min={1.2}
            max={1.9}
            step={0.05}
            onChange={(value) => onChange({ lineHeight: value })}
            ariaLabel="Line spacing"
          />

          <label className="cl-color-row">
            <span>Text colour</span>
            <span className="cl-color-control">
              <input
                type="color"
                value={design.textColor}
                onChange={(event) => onChange({ textColor: event.target.value })}
                aria-label="Text colour"
              />
              <span>{design.textColor.toUpperCase()}</span>
            </span>
          </label>
        </div>
      </section>

      <section className="cl-design-section" aria-labelledby="cl-layout-title">
        <SectionHeading icon={SlidersHorizontal} title="Page &amp; spacing" />
        <div className="cl-design-fields">
          <RangeRow
            label="Page margin"
            value={design.pageMargin}
            display={`${design.pageMargin.toFixed(2)} in`}
            min={0.5}
            max={1.5}
            step={0.05}
            onChange={(value) => onChange({ pageMargin: value })}
            ariaLabel="Page margin in inches"
          />
          <RangeRow
            label="Paragraph spacing"
            value={design.paragraphSpacing}
            display={`${design.paragraphSpacing.toFixed(0)} pt`}
            min={0}
            max={24}
            step={1}
            onChange={(value) => onChange({ paragraphSpacing: value })}
            ariaLabel="Paragraph spacing in points"
          />
          <div className="cl-align-row">
            <span>Body alignment</span>
            <div className="cl-segmented" role="radiogroup" aria-label="Body alignment">
              <button
                type="button"
                role="radio"
                aria-checked={design.alignment === "left"}
                onClick={() => onChange({ alignment: "left" })}
                className={cn(design.alignment === "left" && "is-active")}
              >
                <AlignLeft className="size-3" strokeWidth={2} aria-hidden="true" />
                Left
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={design.alignment === "justify"}
                onClick={() => onChange({ alignment: "justify" })}
                className={cn(design.alignment === "justify" && "is-active")}
              >
                <AlignJustify className="size-3" strokeWidth={2} aria-hidden="true" />
                Justify
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="cl-design-section" aria-labelledby="cl-date-title">
        <SectionHeading
          icon={CalendarDays}
          title="Date"
          description="The letter date is set in Recipient."
        />
        <label className="cl-select-row">
          <span>Date format</span>
          <select
            className="field-input h-9 min-h-0 py-1.5 text-[12px]"
            value={design.dateFormat}
            onChange={(event) =>
              onChange({ dateFormat: event.target.value as CoverLetterDesign["dateFormat"] })
            }
            aria-label="Date format"
          >
            {COVER_LETTER_DATE_FORMATS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </label>
        <p className="cl-date-example">
          <span>Example</span>
          {dateExample}
        </p>
      </section>

      <div className="cl-design-footer">
        <p>
          A4 only · 210 × 297 mm · PDF and Word keep the same margins and template.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="gap-1.5 text-[10.5px]"
        >
          <RotateCcw className="size-3" strokeWidth={1.9} aria-hidden="true" />
          Reset styling
        </Button>
      </div>

      <p className="sr-only">
        Design defaults: {DEFAULT_LETTER_DESIGN.fontSize} point type,{" "}
        {DEFAULT_LETTER_DESIGN.pageMargin} inch margins.
      </p>

      <TemplateGalleryDialog
        open={galleryOpen}
        selected={design.template}
        onClose={() => setGalleryOpen(false)}
        onPreview={openPreview}
        onSelect={selectTemplate}
      />

      <TemplatePreviewDialog
        templateId={previewId}
        letter={letter}
        draft={draft}
        onClose={() => setPreviewId(null)}
        onSelect={selectTemplate}
      />
    </div>
  );
}
