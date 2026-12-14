import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { DEFAULT_DOCUMENT } from "@/lib/defaults";
import {
  pageSizeForLocale,
  preferredPageSize,
} from "@/lib/format";
import {
  buildResumeDocument,
  isLinkedInProfileText,
  markdownToImportLines,
  parseResumeText,
  type ParsedResume,
} from "@/lib/import-resume";

const PLAIN_RESUME = `Jordan Lee
Product Manager
jordan.lee@example.com | +1 (415) 555-0199 | San Francisco, CA
linkedin.com/in/jordanlee | github.com/jordanlee

Summary
Product manager with 7 years of experience shipping B2B SaaS products.

Experience
Senior Product Manager
Acme Analytics | Jan 2021 - Present
• Led a team of 8 to launch a self-serve onboarding flow, increasing activation by 25%.
• Partnered with sales to define pricing tiers.

Product Manager
Northstar Labs | Jun 2018 - Dec 2020
• Shipped an analytics dashboard used by 400 customers.

Education
University of California, Berkeley
B.S. Computer Science | 2014 - 2018

Skills
Product Strategy, Roadmapping, SQL, Figma

Languages
English (Native), Spanish (Professional)
`;

const LINKEDIN_RESUME = `Jordan Lee
Product Manager
San Francisco Bay Area
linkedin.com/in/jordanlee
Contact
jordan.lee@example.com
+1 415 555 0199

Top Skills
Product Strategy
Roadmapping
SQL

Experience
Acme Analytics
Senior Product Manager
Jan 2021 - Present
• Launched a self-serve onboarding flow that lifted activation by 25%.
• Partnered with sales to define pricing tiers.

Education
University of California, Berkeley
B.S. Computer Science
2014 - 2018

Page 1 of 2
`;

const DOCX_MARKDOWN = `# Jordan Lee

Product Manager

jordan\\.lee@example\\.com | \\+1 \\(415\\) 555\\-0199

## Summary

Product manager with 7 years of experience shipping B2B SaaS products\\.

## Experience

### Senior Product Manager | Acme Analytics

Jan 2021 \\- Present

- Led a team of 8 to launch a self\\-serve onboarding flow, increasing activation by 25%\\.
- Partnered with sales to define pricing tiers\\.

## Skills

- Product Strategy
- SQL
`;

describe("PDF-style resume parsing", () => {
  const parsed = parseResumeText(PLAIN_RESUME, { source: "pdf" });

  test("reads the header, summary, and contact details", () => {
    assert.equal(parsed.personal.fullName, "Jordan Lee");
    assert.equal(parsed.personal.jobTitle, "Product Manager");
    assert.equal(parsed.personal.email, "jordan.lee@example.com");
    assert.equal(parsed.personal.phone, "+1 (415) 555-0199");
    assert.equal(parsed.personal.location, "San Francisco, CA");
    assert.equal(parsed.personal.linkedin, "linkedin.com/in/jordanlee");
    assert.equal(parsed.personal.github, "github.com/jordanlee");
    assert.match(parsed.summary, /7 years of experience/);
    assert.equal(parsed.linkedin, false);
  });

  test("splits dated entries and keeps bullets", () => {
    const experience = parsed.sections.find((section) => section.kind === "experience");
    assert.ok(experience);
    assert.equal(experience.entries.length, 2);

    const [first, second] = experience.entries;
    assert.equal(first.title, "Senior Product Manager");
    assert.equal(first.subtitle, "Acme Analytics");
    assert.equal(first.startDate, "Jan 2021");
    assert.equal(first.endDate, "Present");
    assert.match(first.description, /• Led a team of 8/);
    assert.match(first.description, /• Partnered with sales/);

    assert.equal(second.title, "Product Manager");
    assert.equal(second.subtitle, "Northstar Labs");
    assert.equal(second.endDate, "Dec 2020");
  });

  test("maps education, skills, and languages", () => {
    const education = parsed.sections.find((section) => section.kind === "education");
    assert.ok(education);
    assert.equal(education.entries.length, 1);
    assert.equal(education.entries[0].title, "B.S. Computer Science");
    assert.equal(education.entries[0].subtitle, "University of California, Berkeley");
    assert.equal(education.entries[0].startDate, "2014");
    assert.equal(education.entries[0].endDate, "2018");

    const skills = parsed.sections.find((section) => section.kind === "skills");
    assert.ok(skills);
    assert.deepEqual(
      skills.skills.map((skill) => skill.name),
      ["Product Strategy", "Roadmapping", "SQL", "Figma"],
    );

    const languages = parsed.sections.find((section) => section.kind === "languages");
    assert.ok(languages);
    assert.equal(languages.skills[0].name, "English");
    assert.equal(languages.skills[0].description, "Native");
    assert.equal(languages.skills[1].name, "Spanish");
  });

  test("buildResumeDocument only includes checked sections and clears the photo", () => {
    const included = parsed.sections
      .filter((section) => section.kind === "experience")
      .map((section) => section.id);
    const document = buildResumeDocument(parsed, {
      base: DEFAULT_DOCUMENT,
      includedSectionIds: included,
      recordName: "Jordan Lee Resume",
    });

    assert.equal(document.sections.length, 1);
    assert.equal(document.sections[0].kind, "experience");
    assert.equal(document.personal.fullName, "Jordan Lee");
    assert.equal(document.personal.photo, "");
    assert.equal(document.template, DEFAULT_DOCUMENT.template);
    assert.equal(document.format.pageSize, DEFAULT_DOCUMENT.format.pageSize);
    assert.equal(document.meta.slug, "jordan-lee-resume");
    assert.match(
      document.sections[0].kind === "experience"
        ? document.sections[0].entries[0].description
        : "",
      /<ul><li>Led a team of 8/,
    );
  });

  test("custom text sections become safe HTML", () => {
    const parsedWithCustom: ParsedResume = {
      ...parsed,
      sections: [
        ...parsed.sections,
        {
          id: "custom-one",
          kind: "custom",
          title: "Volunteering",
          included: true,
          entries: [],
          skills: [],
          content: "• Mentored students\n• Ran workshops",
        },
      ],
    };
    const document = buildResumeDocument(parsedWithCustom, {
      includedSectionIds: ["custom-one"],
    });
    assert.equal(document.sections.length, 1);
    const section = document.sections[0];
    assert.equal(section.kind, "custom");
    assert.match(section.kind === "custom" ? section.content : "", /<li>Mentored students<\/li>/);
  });
});

describe("LinkedIn PDF import", () => {
  test("detects LinkedIn exports from the profile URL and sections", () => {
    assert.equal(isLinkedInProfileText(LINKEDIN_RESUME), true);
    assert.equal(isLinkedInProfileText(PLAIN_RESUME), false);
  });

  test("maps company before title and ignores page footers", () => {
    const linkedin = isLinkedInProfileText(LINKEDIN_RESUME);
    const parsed = parseResumeText(LINKEDIN_RESUME, { source: "pdf", linkedin });
    assert.equal(parsed.linkedin, true);
    assert.equal(parsed.personal.fullName, "Jordan Lee");
    assert.equal(parsed.personal.location, "San Francisco Bay Area");
    assert.equal(parsed.personal.linkedin, "linkedin.com/in/jordanlee");

    const experience = parsed.sections.find((section) => section.kind === "experience");
    assert.ok(experience);
    assert.equal(experience.entries.length, 1);
    assert.equal(experience.entries[0].title, "Senior Product Manager");
    assert.equal(experience.entries[0].subtitle, "Acme Analytics");

    const serialized = JSON.stringify(parsed.sections);
    assert.equal(serialized.includes("Page 1 of 2"), false);
    assert.ok(parsed.warnings.some((warning) => /LinkedIn layout detected/.test(warning)));
  });

  test("LinkedIn detection requires a real profile signal", () => {
    assert.equal(isLinkedInProfileText("linkedin.com/in/jordanlee"), false);
    assert.equal(
      isLinkedInProfileText("linkedin.com/in/jordanlee\nTop Skills\nSQL"),
      true,
    );
  });
});

describe("DOCX markdown import", () => {
  test("keeps heading levels and list markers", () => {
    const lines = markdownToImportLines(DOCX_MARKDOWN);
    assert.ok(lines.some((line) => line.heading && line.text === "Experience"));
    assert.ok(lines.some((line) => line.bullet && line.text === "SQL"));
    assert.ok(lines.some((line) => line.text === "Senior Product Manager | Acme Analytics"));
  });

  test("parses a converted Word resume", () => {
    const lines = markdownToImportLines(DOCX_MARKDOWN);
    assert.ok(lines.some((line) => line.text === "jordan.lee@example.com | +1 (415) 555-0199"));
    const parsed = parseResumeText(lines, { source: "docx" });
    assert.equal(parsed.personal.fullName, "Jordan Lee");
    assert.equal(parsed.personal.email, "jordan.lee@example.com");
    assert.match(parsed.summary, /B2B SaaS/);
    assert.equal(parsed.summary.endsWith("products."), true);

    const experience = parsed.sections.find((section) => section.kind === "experience");
    assert.ok(experience);
    assert.equal(experience.entries.length, 1);
    assert.equal(experience.entries[0].title, "Senior Product Manager");
    assert.equal(experience.entries[0].subtitle, "Acme Analytics");
    assert.equal(experience.entries[0].startDate, "Jan 2021");
    assert.equal(experience.entries[0].endDate, "Present");
    assert.match(experience.entries[0].description, /• Led a team of 8/);
    assert.equal(experience.entries[0].description.includes("\\"), false);

    const skills = parsed.sections.find((section) => section.kind === "skills");
    assert.ok(skills);
    assert.deepEqual(
      skills.skills.map((skill) => skill.name),
      ["Product Strategy", "SQL"],
    );
  });
});

describe("locale page size defaults", () => {
  test("Letter regions map to Letter", () => {
    assert.equal(pageSizeForLocale("en-US"), "letter");
    assert.equal(pageSizeForLocale("en_CA"), "letter");
    assert.equal(pageSizeForLocale("es-MX"), "letter");
    assert.equal(pageSizeForLocale("en-PH"), "letter");
  });

  test("other regions map to A4", () => {
    assert.equal(pageSizeForLocale("en-GB"), "a4");
    assert.equal(pageSizeForLocale("en-IN"), "a4");
    assert.equal(pageSizeForLocale("de-DE"), "a4");
    assert.equal(pageSizeForLocale("ja-JP"), "a4");
  });

  test("missing regions fall back safely", () => {
    assert.equal(pageSizeForLocale("en"), null);
    assert.equal(pageSizeForLocale(""), null);
    assert.equal(pageSizeForLocale(null), null);
    assert.equal(preferredPageSize(["en"]), "a4");
    assert.equal(preferredPageSize([]), "a4");
  });

  test("the first locale with a region decides", () => {
    assert.equal(preferredPageSize(["en-US", "en-GB"]), "letter");
    assert.equal(preferredPageSize(["fr-FR", "en-US"]), "a4");
    assert.equal(preferredPageSize(["en", "en-US"]), "letter");
  });
});
