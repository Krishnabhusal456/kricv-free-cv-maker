import { Fragment } from "react";
import type {
  DesignSettings,
  EffectiveHeaderStyle,
  PageLayout,
  PersonalInfo,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
  ResumeSkill,
  SkillsSection,
  TemplateDefinition,
} from "@/lib/types";
import { SECTION_PRESETS, levelLabel, visibleSkills } from "@/lib/sections";
import {
  hasSkillDisplayOverrides,
  resolveSkillDisplay,
} from "@/lib/proficiency";
import { educationOrderParts, formatDateRange } from "@/lib/format";
import { hasRichTextMarkup, richTextToPlain } from "@/lib/rich-text";
import {
  BulletList,
  ContactLabeled,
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
      {template.contactStyle === "labeled" ? (
        <ContactLabeled personal={personal} />
      ) : variant === "sidebar" ? (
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

function groupSkills(skills: ResumeSkill[]): Array<{ category: string; items: ResumeSkill[] }> {
  const groups = new Map<string, ResumeSkill[]>();
  skills.forEach((skill) => {
    const category = (skill.category ?? "").trim();
    const key = category || "";
    const bucket = groups.get(key);
    if (bucket) bucket.push(skill);
    else groups.set(key, [skill]);
  });
  return Array.from(groups, ([category, items]) => ({ category, items }));
}

function FormattedSkills({
  section,
  document,
}: {
  section: SkillsSection;
  document: ResumeDocument;
}) {
  const skills = visibleSkills(section);
  if (!skills.length) return null;
  const { format } = document;
  const groups = groupSkills(skills);
  const hasCategories = groups.some((group) => group.category);

  // Categorized skills always use the category presentation. The regular
  // inline/columns control only applies to an uncategorized skill list.
  if (hasCategories) {
    if (format.skillsCategoryLayout === "category-columns") {
      return (
        <div className="cv-skill-category-grid">
          {groups.map((group) => (
            <div className="cv-skill-category" key={group.category || "all"}>
              {group.category && <p className="cv-skill-category-name">{group.category}</p>}
              <ul className="cv-skill-inline-list">
                {group.items.map((skill) => (
                  <li className="cv-skill-name" key={skill.id}>
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="cv-skill-category-inline">
        {groups.map((group) => (
          <p className="cv-skill-category-line" key={group.category || "all"}>
            {group.category && <span className="cv-skill-category-name">{group.category}: </span>}
            <span>{group.items.map((skill) => skill.name.trim()).filter(Boolean).join(" · ")}</span>
          </p>
        ))}
      </div>
    );
  }

  if (format.skillsLayout === "columns") {
    return (
      <ul className="cv-skill-column-list">
        {skills.map((skill) => (
          <li className="cv-skill-name" key={skill.id}>
            {skill.name}
          </li>
        ))}
      </ul>
    );
  }

  return <p className="cv-inline-skills">{skillNameList(skills)}</p>;
}

function SkillRows({
  section,
  template,
  document,
}: {
  section: SkillsSection;
  template: TemplateDefinition;
  document: ResumeDocument;
}) {
  const skills = visibleSkills(section);
  if (!skills.length) return null;

  if (section.kind === "skills") {
    return <FormattedSkills section={section} document={document} />;
  }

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

function EntryDescription({ entry, section }: { entry: ResumeEntry; section: ResumeSection }) {
  const preset = SECTION_PRESETS[section.kind];
  if (!richTextToPlain(entry.description).trim()) return null;
  if (hasRichTextMarkup(entry.description)) {
    return (
      <RichText
        html={entry.description}
        className={cn("cv-entry-body", preset.bullets ? "cv-rich--bullets" : "cv-entry-body--plain")}
      />
    );
  }
  if (preset.bullets) {
    return (
      <BulletList
        description={entry.description}
        className="cv-entry-body"
        markerClassName="cv-entry-marker"
        itemClassName="cv-entry-line"
      />
    );
  }
  return <DescriptionText description={entry.description} className="cv-entry-body cv-entry-body--plain" />;
}

function EntryLink({ href, url }: { href: string; url: string }) {
  return (
    <a className="cv-link cv-entry-link" href={href} target="_blank" rel="noreferrer noopener">
      {displayUrl(url)}
    </a>
  );
}

function EducationEntry({
  entry,
  section,
  document,
}: {
  entry: ResumeEntry;
  section: ResumeSection;
  document: ResumeDocument;
}) {
  const { format } = document;
  const values: Record<"institution" | "degree" | "year", string> = {
    institution: entry.subtitle.trim(),
    degree: entry.title.trim(),
    year: formatDateRange(entry.startDate, entry.endDate, format.dateFormat),
  };
  const parts = educationOrderParts(format.educationOrder)
    .map((part) => ({ key: part, value: values[part] }))
    .filter((part) => part.value);
  const location = entry.location.trim();
  const link = entry.url.trim() ? normalizeUrl(entry.url) : null;
  const layout = format.educationLayout;

  return (
    <article
      className="cv-entry cv-entry--education"
      data-education-layout={layout}
      data-education-order={format.educationOrder}
    >
      {layout === "inline" ? (
        <p className="cv-education-inline">
          {parts.map((part, index) => (
            <Fragment key={part.key}>
              {index > 0 && <span className="cv-meta-sep"> · </span>}
              <span className={`cv-education-part cv-education-${part.key}`}>{part.value}</span>
            </Fragment>
          ))}
          {(parts.length > 0 && (location || link)) && <span className="cv-meta-sep"> · </span>}
          {location && <span className="cv-education-part cv-education-location">{location}</span>}
          {location && link && <span className="cv-meta-sep"> · </span>}
          {link && <EntryLink href={link} url={entry.url} />}
        </p>
      ) : (
        <div className="cv-education-stacked">
          {parts.length > 0 && (
            <h3 className="cv-entry-title cv-education-primary">{parts[0].value}</h3>
          )}
          {(parts.length > 1 || location || link) && (
            <p className="cv-entry-meta cv-education-meta">
              {parts.slice(1).map((part, index) => (
                <Fragment key={part.key}>
                  {index > 0 && <span className="cv-meta-sep"> · </span>}
                  <span className={`cv-education-part cv-education-${part.key}`}>{part.value}</span>
                </Fragment>
              ))}
              {parts.length > 1 && (location || link) && <span className="cv-meta-sep"> · </span>}
              {location && <span className="cv-education-location">{location}</span>}
              {location && link && <span className="cv-meta-sep"> · </span>}
              {link && <EntryLink href={link} url={entry.url} />}
            </p>
          )}
        </div>
      )}
      <EntryDescription entry={entry} section={section} />
    </article>
  );
}

function EntryBlock({
  entry,
  section,
  document,
}: {
  entry: ResumeEntry;
  section: ResumeSection;
  document: ResumeDocument;
}) {
  if (section.kind === "education") {
    return <EducationEntry entry={entry} section={section} document={document} />;
  }

  const link = entry.url.trim() ? normalizeUrl(entry.url) : null;
  const subtitle = entry.subtitle.trim();
  const location = entry.location.trim();

  return (
    <article className={cn("cv-entry", `cv-entry--${section.kind}`)}>
      <div className="cv-entry-head">
        <div className={cn("cv-entry-heading", subtitle && "cv-entry-heading--with-subtitle")}>
          <h3 className="cv-entry-title">{entry.title.trim() || "Untitled"}</h3>
          {(subtitle || location || link) && (
            <p className="cv-entry-meta">
              {subtitle && <span className="cv-entry-org">{subtitle}</span>}
              {subtitle && link && <span className="cv-meta-sep"> · </span>}
              {link && <EntryLink href={link} url={entry.url} />}
              {location && <span className="cv-entry-location">{location}</span>}
            </p>
          )}
        </div>
        <DateRange entry={entry} className="cv-entry-dates" format={document.format.dateFormat} />
      </div>
      <EntryDescription entry={entry} section={section} />
    </article>
  );
}

export function SectionBlock({
  section,
  template,
  document,
  showHeading,
  sectionIndex,
  layout,
  entries,
  headingOnly = false,
}: {
  section: ResumeSection;
  template: TemplateDefinition;
  document: ResumeDocument;
  showHeading: boolean;
  sectionIndex?: number;
  layout: PageLayout;
  entries?: ResumeEntry[];
  headingOnly?: boolean;
}) {
  const numbered = template.numbered === true;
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
        <SkillRows section={section} template={template} document={document} />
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
              <EntryBlock key={entry.id} entry={entry} section={section} document={document} />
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
        document={props.document}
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
