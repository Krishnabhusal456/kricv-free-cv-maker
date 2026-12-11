import type {
  DesignSettings,
  EffectiveHeaderStyle,
  PageLayout,
  PersonalInfo,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  SkillsSection,
  TemplateDefinition,
} from "@/lib/types";
import { SECTION_PRESETS, levelLabel, visibleSkills } from "@/lib/sections";
import {
  hasSkillDisplayOverrides,
  resolveSkillDisplay,
} from "@/lib/proficiency";
import { hasRichTextMarkup, richTextToPlain } from "@/lib/rich-text";
import {
  BulletList,
  ContactSeparated,
  ContactStack,
  DateRange,
  DescriptionText,
  Initials,
  LevelDots,
  skillNameList,
  visibleEntries,
} from "@/components/preview/shared";
import { RichText } from "@/components/preview/RichText";
import { cn, displayUrl, normalizeUrl } from "@/lib/utils";

export interface BlockRendererProps {
  document: ResumeDocument;
  template: TemplateDefinition;
  layout: PageLayout;
  headerStyle: EffectiveHeaderStyle;
  design: DesignSettings;
  headerVariant?: "full" | "sidebar";
}

function effectivePhotoPosition(
  personal: PersonalInfo,
  template: TemplateDefinition,
  design: DesignSettings,
): "left" | "right" | "hidden" {
  if (design.photoPosition !== "auto") return design.photoPosition;
  return template.photo ? "right" : "hidden";
}

export function HeaderBlock({ document, template, layout, headerStyle, headerVariant }: BlockRendererProps) {
  const { personal } = document;
  const variant = headerVariant ?? (layout === "sidebar" ? "sidebar" : "full");
  const photoPosition = effectivePhotoPosition(personal, template, document.design);
  const hasPhoto = Boolean(personal.photo) && photoPosition !== "hidden";
  const showMonogram = !hasPhoto && template.photo && photoPosition !== "hidden";
  const identity = (
    <div className="cv-identity">
      <h1 className="cv-name">{personal.fullName.trim() || "Your Name"}</h1>
      {personal.jobTitle.trim() && <p className="cv-role">{personal.jobTitle.trim()}</p>}
      {variant === "sidebar" ? (
        <ContactStack
          personal={personal}
          className="cv-contact cv-contact--stack"
          itemClassName="cv-contact-item"
        />
      ) : (
        <ContactSeparated
          personal={personal}
          separator={<span className="cv-contact-dot" />}
          className="cv-contact"
          itemClassName="cv-contact-item"
        />
      )}
    </div>
  );

  const media = hasPhoto ? (
    <img src={personal.photo} alt="" className="cv-photo" aria-hidden="true" />
  ) : showMonogram ? (
    <Initials name={personal.fullName} className="cv-monogram" />
  ) : null;

  if (headerStyle === "banner") {
    return (
      <header className={cn("cv-header cv-header--banner", variant === "sidebar" && "cv-header--in-side")}>
        <div className="cv-banner">
          <div className="cv-banner-main">
            {identity}
            {media}
          </div>
        </div>
      </header>
    );
  }

  if (headerStyle === "center") {
    return (
      <header className={cn("cv-header cv-header--center", variant === "sidebar" && "cv-header--in-side")}>
        {media && <div className="cv-header-media">{media}</div>}
        {identity}
      </header>
    );
  }

  return (
    <header
      className={cn(
        "cv-header cv-header--left",
        variant === "sidebar" && "cv-header--in-side",
        photoPosition === "left" && "cv-header--photo-left",
      )}
    >
      {photoPosition === "left" && media && <div className="cv-header-media">{media}</div>}
      {identity}
      {photoPosition !== "left" && media && <div className="cv-header-media">{media}</div>}
    </header>
  );
}

export function SummaryBlock({ document }: { document: ResumeDocument }) {
  const summary = document.personal.summary;
  if (!richTextToPlain(summary).trim()) return null;
  if (hasRichTextMarkup(summary)) {
    return <RichText html={summary} className="cv-summary cv-summary--rich" />;
  }
  return <p className="cv-summary">{summary.trim()}</p>;
}

function SkillRows({ section, template }: { section: SkillsSection; template: TemplateDefinition }) {
  const skills = visibleSkills(section);
  if (!skills.length) return null;

  // Keep the original language layout until a display choice or description is
  // added, so existing CVs render exactly as before.
  if (section.kind === "languages" && !hasSkillDisplayOverrides(section)) {
    return (
      <div className="cv-language-list">
        {skills.map((skill) => (
          <div key={skill.id} className="cv-language-row">
            <span className="cv-language-name">{skill.name}</span>
            <span className="cv-language-level">{levelLabel(skill.level, "languages")}</span>
          </div>
        ))}
      </div>
    );
  }

  // Languages and per-item overrides use the customizable renderer. This is
  // also what keeps a level saved when the user chooses to hide it.
  if (section.kind === "languages" || hasSkillDisplayOverrides(section)) {
    return (
      <div className="cv-skill-custom-list">
        {skills.map((skill) => {
          const display = resolveSkillDisplay(section, skill, template);
          const description = skill.description.trim();
          const descriptionNode = description ? (
            <RichText html={description} className="cv-skill-description" />
          ) : null;

          if (display === "bar") {
            return (
              <div
                key={skill.id}
                className={cn(
                  "cv-bar-row cv-skill-custom-item",
                  description && "cv-skill-custom-item--described",
                )}
              >
                <div className="cv-bar-label">
                  <span className="cv-skill-name">{skill.name}</span>
                  <span className="cv-bar-level">{levelLabel(skill.level, section.kind)}</span>
                </div>
                <span className="cv-bar-track">
                  <span
                    className="cv-bar-fill"
                    style={{ width: `${Math.max(0, Math.min(5, skill.level)) * 20}%` }}
                  />
                </span>
                {descriptionNode}
              </div>
            );
          }

          return (
            <div
              key={skill.id}
              className={cn(
                "cv-skill-custom-row",
                description && "cv-skill-custom-item--described",
              )}
            >
              <div className="cv-skill-custom-head">
                <span className="cv-skill-name">{skill.name}</span>
                {display === "label" && (
                  <span className="cv-skill-level">
                    <span className="cv-skill-level-sep"> – </span>
                    {levelLabel(skill.level, section.kind)}
                  </span>
                )}
                {display === "dots" && (
                  <LevelDots
                    level={skill.level}
                    className="cv-skill-dots"
                    filledClassName="cv-bg-accent"
                    emptyClassName="cv-bg-line"
                  />
                )}
              </div>
              {descriptionNode}
            </div>
          );
        })}
      </div>
    );
  }

  if (template.skills === "tags") {
    return (
      <div className="cv-tag-list">
        {skills.map((skill) => (
          <span key={skill.id} className="cv-tag">
            {skill.name}
          </span>
        ))}
      </div>
    );
  }

  if (template.skills === "bars") {
    return (
      <div className="cv-bar-list">
        {skills.map((skill) => (
          <div key={skill.id} className="cv-bar-row">
            <div className="cv-bar-label">
              <span>{skill.name}</span>
              <span className="cv-bar-level">{levelLabel(skill.level, "skills")}</span>
            </div>
            <span className="cv-bar-track">
              <span
                className="cv-bar-fill"
                style={{ width: `${Math.max(0, Math.min(5, skill.level)) * 20}%` }}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (template.skills === "inline") {
    return <p className="cv-inline-skills">{skillNameList(skills)}</p>;
  }

  return (
    <div className="cv-skill-grid">
      {skills.map((skill) => (
        <div key={skill.id} className="cv-skill-row">
          <span className="cv-skill-name">{skill.name}</span>
          <LevelDots
            level={skill.level}
            className="cv-skill-dots"
            filledClassName="cv-bg-accent"
            emptyClassName="cv-bg-line"
          />
        </div>
      ))}
    </div>
  );
}

function EntryBlock({ entry, section }: { entry: ResumeEntry; section: ResumeSection }) {
  const preset = SECTION_PRESETS[section.kind];
  const link = entry.url.trim() ? normalizeUrl(entry.url) : null;
  const meta = [entry.subtitle.trim(), entry.location.trim()].filter(Boolean);

  return (
    <article className={cn("cv-entry", `cv-entry--${section.kind}`)}>
      <div className="cv-entry-head">
        <div className="cv-entry-heading">
          <h3 className="cv-entry-title">{entry.title.trim() || "Untitled"}</h3>
          {(meta.length > 0 || link) && (
            <p className="cv-entry-meta">
              {meta.map((value, index) => (
                <span key={`${value}-${index}`}>
                  {index > 0 && <span className="cv-meta-sep"> · </span>}
                  <span className={index === 0 ? "cv-entry-org" : "cv-entry-location"}>{value}</span>
                </span>
              ))}
              {meta.length > 0 && link && <span className="cv-meta-sep"> · </span>}
              {link && (
                <a className="cv-link cv-entry-link" href={link} target="_blank" rel="noreferrer noopener">
                  {displayUrl(entry.url)}
                </a>
              )}
            </p>
          )}
        </div>
        <DateRange entry={entry} className="cv-entry-dates" />
      </div>
      {richTextToPlain(entry.description).trim() &&
        (hasRichTextMarkup(entry.description) ? (
          <RichText
            html={entry.description}
            className={cn(
              "cv-entry-body",
              preset.bullets ? "cv-rich--bullets" : "cv-entry-body--plain",
            )}
          />
        ) : preset.bullets ? (
          <BulletList
            description={entry.description}
            className="cv-entry-body"
            markerClassName="cv-entry-marker"
            itemClassName="cv-entry-line"
          />
        ) : (
          <DescriptionText description={entry.description} className="cv-entry-body cv-entry-body--plain" />
        ))}
    </article>
  );
}

export function SectionBlock({
  section,
  template,
  showHeading,
  sectionIndex,
  layout,
  entries,
  headingOnly = false,
}: {
  section: ResumeSection;
  template: TemplateDefinition;
  showHeading: boolean;
  sectionIndex?: number;
  layout: PageLayout;
  entries?: ResumeEntry[];
  headingOnly?: boolean;
}) {
  const numbered = template.id === "editorial" || template.id === "tech";
  const visible = entries ?? visibleEntries(section);

  return (
    <section className={cn("cv-section", `cv-section--${section.kind}`, `cv-heading-${template.heading}`)}>
      {showHeading && (
        <div className="cv-section-heading">
          {numbered && sectionIndex ? (
            <span className="cv-section-number">{String(sectionIndex).padStart(2, "0")}</span>
          ) : null}
          <h2 className="cv-section-title">{section.title.trim() || "Section"}</h2>
          <span className="cv-heading-line" aria-hidden="true" />
        </div>
      )}

      {!headingOnly && (section.kind === "skills" || section.kind === "languages") && (
        <SkillRows section={section} template={template} />
      )}

      {!headingOnly && section.kind === "custom" &&
        (hasRichTextMarkup(section.content) ? (
          <RichText html={section.content} className="cv-custom-body" />
        ) : (
          <BulletList
            description={section.content}
            className="cv-custom-body"
            markerClassName="cv-entry-marker"
            itemClassName="cv-entry-line"
          />
        ))}

      {!headingOnly &&
        section.kind !== "skills" &&
        section.kind !== "languages" &&
        section.kind !== "custom" && (
          <div className={cn("cv-entry-list", layout === "sidebar" && "cv-entry-list--sidebar")}>
            {visible.map((entry) => (
              <EntryBlock key={entry.id} entry={entry} section={section} />
            ))}
          </div>
        )}
    </section>
  );
}

export function RenderBlock({
  block,
  props,
}: {
  block: {
    type: "header" | "summary" | "section";
    section?: ResumeSection;
    entries?: ResumeEntry[];
    showHeading?: boolean;
    headingOnly?: boolean;
    sectionIndex?: number;
    id: string;
  };
  props: BlockRendererProps;
}) {
  if (block.type === "header") {
    return <HeaderBlock {...props} />;
  }
  if (block.type === "summary") {
    return <SummaryBlock document={props.document} />;
  }
  if (block.section) {
    return (
      <SectionBlock
        section={block.section}
        template={props.template}
        showHeading={block.showHeading !== false}
        sectionIndex={block.sectionIndex}
        layout={props.layout}
        entries={block.entries}
        headingOnly={block.headingOnly}
      />
    );
  }
  return null;
}
