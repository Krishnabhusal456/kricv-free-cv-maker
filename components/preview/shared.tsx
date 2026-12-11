import type { CSSProperties, ReactNode } from "react";
import { fontStack } from "@/lib/fonts";
import {
  getVisibleSections,
  isSectionEmpty,
  visibleEntries,
  visibleSkills,
} from "@/lib/sections";
import type { PersonalInfo, ResumeDocument, ResumeEntry, ResumeSkill } from "@/lib/types";
import {
  cn,
  displayUrl,
  formatDateRange,
  hexToRgba,
  mailtoHref,
  normalizeUrl,
  splitLines,
  telHref,
} from "@/lib/utils";

export { getVisibleSections, isSectionEmpty, visibleEntries, visibleSkills };

export interface ContactItem {
  key: string;
  label: string;
  href: string | null;
  display: string;
}

export function getContactItems(personal: PersonalInfo): ContactItem[] {
  const items: Array<ContactItem | null> = [
    personal.email.trim()
      ? {
          key: "email",
          label: personal.email.trim(),
          display: personal.email.trim(),
          href: mailtoHref(personal.email),
        }
      : null,
    personal.phone.trim()
      ? {
          key: "phone",
          label: personal.phone.trim(),
          display: personal.phone.trim(),
          href: telHref(personal.phone),
        }
      : null,
    personal.location.trim()
      ? {
          key: "location",
          label: personal.location.trim(),
          display: personal.location.trim(),
          href: null,
        }
      : null,
    personal.website.trim()
      ? {
          key: "website",
          label: personal.website.trim(),
          display: displayUrl(personal.website.trim()),
          href: normalizeUrl(personal.website),
        }
      : null,
    personal.linkedin.trim()
      ? {
          key: "linkedin",
          label: personal.linkedin.trim(),
          display: displayUrl(personal.linkedin.trim()),
          href: normalizeUrl(personal.linkedin),
        }
      : null,
    personal.github.trim()
      ? {
          key: "github",
          label: personal.github.trim(),
          display: displayUrl(personal.github.trim()),
          href: normalizeUrl(personal.github),
        }
      : null,
  ];

  return items.filter((item): item is ContactItem => item !== null);
}

export function cvStyle(document: ResumeDocument): CSSProperties {
  const { design } = document;
  return {
    fontFamily: fontStack(design.fontFamily),
    fontSize: `${design.fontSize}px`,
    lineHeight: design.lineHeight,
    letterSpacing: `${design.letterSpacing}px`,
    color: design.textColor,
    backgroundColor: design.backgroundColor,
    "--cv-accent": design.accentColor,
    "--cv-secondary": design.secondaryColor,
    "--cv-text": design.textColor,
    "--cv-muted": hexToRgba(design.textColor, 0.66),
    "--cv-faint": hexToRgba(design.textColor, 0.46),
    "--cv-line": hexToRgba(design.textColor, 0.15),
    "--cv-line-strong": hexToRgba(design.textColor, 0.28),
    "--cv-accent-soft": hexToRgba(design.accentColor, 0.1),
    "--cv-accent-medium": hexToRgba(design.accentColor, 0.2),
    "--cv-secondary-soft": hexToRgba(design.secondaryColor, 0.12),
    "--cv-secondary-medium": hexToRgba(design.secondaryColor, 0.26),
    "--cv-surface": hexToRgba(design.textColor, 0.035),
    "--cv-surface-strong": hexToRgba(design.textColor, 0.075),
    "--cv-page-padding": `${design.pageMargin}px`,
    "--cv-section-gap": `${design.sectionSpacing}px`,
    "--cv-content-gap": `${design.contentSpacing}px`,
    "--cv-heading-case": design.headingCase === "upper" ? "uppercase" : "none",
  } as CSSProperties;
}

export function ContactLink({
  item,
  className,
}: {
  item: ContactItem;
  className?: string;
}) {
  const content = item.display;
  if (!item.href) return <span className={className}>{content}</span>;
  return (
    <a
      href={item.href}
      target={item.key === "email" || item.key === "phone" ? undefined : "_blank"}
      rel={item.key === "email" || item.key === "phone" ? undefined : "noreferrer noopener"}
      className={cn("cv-link", className)}
    >
      {content}
    </a>
  );
}

export function ContactSeparated({
  personal,
  separator = "·",
  className,
  itemClassName,
}: {
  personal: PersonalInfo;
  separator?: ReactNode;
  className?: string;
  itemClassName?: string;
}) {
  const contacts = getContactItems(personal);
  if (!contacts.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center", className)}>
      {contacts.map((item, index) => (
        <span key={item.key} className="inline-flex min-w-0 items-center">
          {index > 0 && (
            <span aria-hidden="true" className="mx-[0.6em] opacity-45">
              {separator}
            </span>
          )}
          <ContactLink item={item} className={itemClassName} />
        </span>
      ))}
    </div>
  );
}

export function ContactStack({
  personal,
  className,
  itemClassName,
}: {
  personal: PersonalInfo;
  className?: string;
  itemClassName?: string;
}) {
  const contacts = getContactItems(personal);
  if (!contacts.length) return null;
  return (
    <div className={cn("flex flex-col", className)}>
      {contacts.map((item) => (
        <span key={item.key} className={cn("min-w-0 break-words", itemClassName)}>
          <ContactLink item={item} />
        </span>
      ))}
    </div>
  );
}

export function BulletList({
  description,
  className,
  itemClassName,
  markerClassName,
  marker = "•",
}: {
  description: string;
  className?: string;
  itemClassName?: string;
  markerClassName?: string;
  marker?: string;
}) {
  const lines = splitLines(description);
  if (!lines.length) return null;
  return (
    <ul className={cn("space-y-[0.3em]", className)}>
      {lines.map((line, index) => (
        <li key={`${line}-${index}`} className={cn("flex gap-[0.55em]", itemClassName)}>
          <span aria-hidden="true" className={cn("shrink-0", markerClassName)}>
            {marker}
          </span>
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export function DescriptionText({
  description,
  className,
}: {
  description: string;
  className?: string;
}) {
  const lines = splitLines(description);
  if (!lines.length) return null;
  return (
    <div className={cn("space-y-[0.22em]", className)}>
      {lines.map((line, index) => (
        <p key={`${line}-${index}`}>{line}</p>
      ))}
    </div>
  );
}

export function DateRange({
  entry,
  className,
}: {
  entry: ResumeEntry;
  className?: string;
}) {
  const value = formatDateRange(entry.startDate, entry.endDate);
  if (!value) return null;
  return <span className={className}>{value}</span>;
}

export function Initials({
  name,
  className,
  style,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length
    ? `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toUpperCase()
    : "CV";
  return (
    <span className={className} style={style} aria-hidden="true">
      {initials}
    </span>
  );
}

export function LevelDots({
  level,
  className,
  filledClassName,
  emptyClassName,
}: {
  level: number;
  className?: string;
  filledClassName?: string;
  emptyClassName?: string;
}) {
  const safeLevel = Math.max(0, Math.min(5, Math.round(level)));
  return (
    <span aria-hidden="true" className={cn("inline-flex items-center gap-[0.22em]", className)}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-[0.4em] w-[0.4em] rounded-full",
            index < safeLevel ? filledClassName : emptyClassName,
          )}
        />
      ))}
    </span>
  );
}

export function LevelBars({
  level,
  className,
  fillClassName,
  trackClassName,
}: {
  level: number;
  className?: string;
  fillClassName?: string;
  trackClassName?: string;
}) {
  const safeLevel = Math.max(0, Math.min(5, Math.round(level)));
  return (
    <span aria-hidden="true" className={cn("inline-flex items-center gap-[0.18em]", className)}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-[0.38em] w-[0.9em] rounded-[1px]",
            index < safeLevel ? fillClassName : trackClassName,
          )}
        />
      ))}
    </span>
  );
}

export function SkillLevelLabel({
  level,
  kind,
  className,
}: {
  level: number;
  kind: "skills" | "languages";
  className?: string;
}) {
  const labels =
    kind === "languages"
      ? ["Basic", "Conversational", "Professional", "Fluent", "Native"]
      : ["Learning", "Familiar", "Proficient", "Advanced", "Expert"];
  const safe = Math.max(1, Math.min(5, Math.round(level)));
  return <span className={className}>{labels[safe - 1]}</span>;
}

export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn("text-[0.78em] font-semibold uppercase tracking-[0.16em]", className)}>
      {children}
    </h2>
  );
}

export function skillNameList(skills: ResumeSkill[]): string {
  return skills.map((skill) => skill.name.trim()).filter(Boolean).join("  ·  ");
}
