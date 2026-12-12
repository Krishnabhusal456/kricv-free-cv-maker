import { cn } from "@/lib/utils";
import type { CoverLetterTemplateId } from "@/lib/cover-letter";

export function TemplateThumb({
  id,
  className,
}: {
  id: CoverLetterTemplateId;
  className?: string;
}) {
  return (
    <div
      className={cn("cl-thumb", `cl-thumb-${id}`, className)}
      data-thumb={id}
      aria-hidden="true"
    >
      {id === "modern" ? (
        <>
          <div className="cl-thumb-split">
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact" />
          </div>
          <span className="cl-thumb-rule" />
          <span className="cl-thumb-line w-8" />
          <span className="cl-thumb-line w-9" />
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-4/5" />
          </div>
        </>
      ) : null}
      {id === "classic" ? (
        <>
          <span className="cl-thumb-title" />
          <span className="cl-thumb-subtitle" />
          <span className="cl-thumb-double-rule" />
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-5" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/5" />
          </div>
        </>
      ) : null}
      {id === "professional" ? (
        <>
          <div className="cl-thumb-band">
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact" />
          </div>
          <div className="cl-thumb-cols">
            <span className="cl-thumb-line w-full" />
            <span className="cl-thumb-line w-4/5" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-2/3" />
          </div>
        </>
      ) : null}
      {id === "creative" ? (
        <>
          <aside className="cl-thumb-rail">
            <span className="cl-thumb-avatar" />
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact" />
            <span className="cl-thumb-contact" />
            <span className="cl-thumb-contact w-3/4" />
          </aside>
          <div className="cl-thumb-creative-body">
            <span className="cl-thumb-line w-1/2" />
            <span className="cl-thumb-line w-2/3" />
            <div className="cl-thumb-copy">
              <span />
              <span />
              <span className="w-4/5" />
            </div>
          </div>
        </>
      ) : null}
      {id === "student" ? (
        <>
          <span className="cl-thumb-top-rule" />
          <div className="cl-thumb-student-head">
            <span className="cl-thumb-avatar" />
            <span className="cl-thumb-name" />
          </div>
          <span className="cl-thumb-contact" />
          <span className="cl-thumb-chip" />
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-2/3" />
          </div>
        </>
      ) : null}
      {id === "classic-formal" ? (
        <>
          <span className="cl-thumb-title" />
          <span className="cl-thumb-subtitle" />
          <span className="cl-thumb-contact cl-thumb-centered" />
          <span className="cl-thumb-double-rule" />
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-5" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/5" />
          </div>
        </>
      ) : null}
      {id === "modern-header" ? (
        <>
          <div className="cl-thumb-band cl-thumb-band-split">
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact" />
          </div>
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-6" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-4/5" />
            <span className="w-2/3" />
          </div>
        </>
      ) : null}
      {id === "executive" ? (
        <>
          <div className="cl-thumb-exec-head">
            <span className="cl-thumb-avatar cl-thumb-square" />
            <span className="min-w-0 flex-1">
              <span className="cl-thumb-name" />
              <span className="cl-thumb-subtitle cl-thumb-left" />
            </span>
          </div>
          <span className="cl-thumb-fine-rule" />
          <span className="cl-thumb-contact" />
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/5" />
          </div>
        </>
      ) : null}
      {id === "professional-sidebar" ? (
        <>
          <aside className="cl-thumb-ps-rail">
            <span className="cl-thumb-avatar" />
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact" />
            <span className="cl-thumb-contact w-3/4" />
            <span className="cl-thumb-contact w-1/2" />
          </aside>
          <div className="cl-thumb-ps-body">
            <span className="cl-thumb-line w-2/3" />
            <span className="cl-thumb-line w-1/2" />
            <div className="cl-thumb-copy">
              <span />
              <span />
              <span className="w-4/5" />
              <span className="w-1/2" />
            </div>
          </div>
        </>
      ) : null}
      {id === "minimal" ? (
        <>
          <span className="cl-thumb-name cl-thumb-name-wide" />
          <span className="cl-thumb-subtitle cl-thumb-left" />
          <span className="cl-thumb-contact" />
          <span className="cl-thumb-fine-rule" />
          <div className="cl-thumb-meta cl-thumb-meta-stack">
            <span className="cl-thumb-line w-3" />
            <span className="cl-thumb-line w-5" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/4" />
          </div>
        </>
      ) : null}
      {id === "corporate" ? (
        <>
          <div className="cl-thumb-corp-head">
            <span className="cl-thumb-corp-mark" />
            <span className="min-w-0 flex-1">
              <span className="cl-thumb-name" />
              <span className="cl-thumb-subtitle cl-thumb-left" />
            </span>
            <span className="cl-thumb-contact cl-thumb-contact-short" />
          </div>
          <span className="cl-thumb-corp-bar" />
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-5" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-2/3" />
          </div>
        </>
      ) : null}
      {id === "creative-accent" ? (
        <>
          <div className="cl-thumb-ca-block">
            <span className="cl-thumb-name" />
            <span className="cl-thumb-subtitle cl-thumb-left" />
            <span className="cl-thumb-contact" />
          </div>
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-5" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-4/5" />
          </div>
        </>
      ) : null}
      {id === "academic" ? (
        <>
          <span className="cl-thumb-title cl-thumb-title-sm" />
          <span className="cl-thumb-subtitle" />
          <span className="cl-thumb-contact cl-thumb-centered" />
          <span className="cl-thumb-double-rule" />
          <div className="cl-thumb-meta cl-thumb-meta-stack">
            <span className="cl-thumb-line w-3" />
            <span className="cl-thumb-line w-5" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/4" />
          </div>
        </>
      ) : null}
      {id === "bold-contemporary" ? (
        <>
          <div className="cl-thumb-bold-head">
            <span className="cl-thumb-name cl-thumb-name-xl" />
            <span className="cl-thumb-contact cl-thumb-contact-short" />
          </div>
          <span className="cl-thumb-bold-rule" />
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-4" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy">
            <span />
            <span />
            <span className="w-3/4" />
          </div>
        </>
      ) : null}
      {id === "compact" ? (
        <>
          <div className="cl-thumb-compact-head">
            <span className="cl-thumb-name" />
            <span className="cl-thumb-contact cl-thumb-contact-short" />
          </div>
          <span className="cl-thumb-rule" />
          <div className="cl-thumb-meta">
            <span className="cl-thumb-line w-4" />
            <span className="cl-thumb-line w-3" />
          </div>
          <div className="cl-thumb-copy cl-thumb-copy-dense">
            <span />
            <span />
            <span />
            <span />
            <span className="w-1/2" />
          </div>
        </>
      ) : null}
    </div>
  );
}
