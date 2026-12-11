# Repository research, licensing review, and architecture

Date: 7 December 2026
Project: KriCV — a complete, private, client-side CV maker

This document records what was inspected in the four reference repositories, what
was worth reusing, what was deliberately rejected, and the architecture that the
current implementation follows. Nothing in this document is a claim that a file
was copied; the reference projects were used as design and engineering research.
The final implementation is original code written for this project.

---

## 1. Method

- Downloaded the default branch of each repository as an archive.
- Read the README, `package.json`, licence, source tree, template registry, data
  model, editor shell, preview/measurement code, and export code.
- Looked at the actual template thumbnails and CSS for the static template pack.
- Compared five areas: data model, editing UX, template rendering, pagination /
  preview accuracy, and PDF/DOCX export.
- Ran a licence review before deciding what could be adapted.

Repositories inspected:

| Repository | Default branch | Language | Licence | Size (approx.) |
| --- | --- | --- | --- | --- |
| `samuelbelo/cvfree` | `main` | TypeScript / Next.js | MIT | 5.6 MB, 176 files |
| `liusha-com/resumv` | `main` | TypeScript / Astro + React | MIT | 7.4 MB, 332 files |
| `hammad-bin-siddique/resumify` | `main` | HTML / CSS / vanilla JS | MIT | 263 KB, 22 files |
| `awesome-resume-templates/html-resume-templates` | `main` | HTML / CSS | MIT | 2.8 MB, 105 files |

All four are MIT licensed. MIT permits reuse, modification, and commercial use
provided the copyright notice and permission notice are retained for substantial
portions. This project keeps the notices and attribution in
[`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) and only re-implements
layout ideas rather than copying files wholesale.

---

## 2. Repository profiles

### 2.1 `samuelbelo/cvfree`

**Stack:** Next.js 16, React 19, TypeScript, Tailwind, dnd-kit, Tiptap,
`docx`, `pdf-lib`, Puppeteer, Zod, i18n. Includes authentication, a database,
sharing tokens, multiple resumes, and optional AI helpers.

**Strengths**

- The most product-complete editor of the four: editor shell, collapsible
  section cards, drag reordering, photo upload, template registry with 14
  templates, ATS analysis, import from JSON Resume/LinkedIn, and export.
- A single resume document shape is shared by the editor, JSON backup, and
  server exports.
- The `fit-page` component measures a hidden copy of the document and can
  tighten spacing to fit a target page count. This is a strong idea for
  keeping a resume to one page without guessing.
- Template metadata separates tags (`ats`, `photo`, `two-column`, `docx`,
  `creative`), defaults, and capabilities from the rendering component.
- DOCX export is generated from the same document model, not from the DOM.

**Limitations / why it was not cloned**

- PDF generation runs on the server with Puppeteer and a Chrome binary. The
  requirement here is a fully static, client-side app with no backend.
- Authentication, database, API routes, AI, and share-token infrastructure are
  unnecessary for a local-first product and would dominate the codebase.
- The template designs are pleasant but largely single-column; the reference
  set does not cover the full category range requested here.
- Tiptap was not adopted; a small sanitized `contenteditable` editor now covers
  the same formatting needs without the dependency, and DOCX export emits native
  runs and lists.

**Adopted ideas**

- One document shape for edit, preview, JSON, and export.
- Collapsible, draggable section cards with explicit hide/show controls.
- Photo resize on upload rather than storing the original file.
- Template registry with capability metadata.
- A hidden measuring pass as the basis for page fitting.

### 2.2 `liusha-com/resumv`

**Stack:** Astro pages, React islands, TypeScript, localStorage. It vendors a
pinned copy of Reactive Resume (MIT, Amruth Pillai) for the PDF schema and
`@react-pdf/renderer` output.

**Strengths**

- 15 templates with distinct personalities (Onyx, Azurill, Bronzor, Chikorita,
  Ditgar, Ditto, Gengar, Glalie, Kakuna, Lapras, and others).
- Genuinely client-side PDF generation in a Web Worker, with no account.
- `resume-flow.ts` is a smart piece of engineering: it removes the manual page
  grouping from Reactive Resume data and lets PDF overflow create physical page
  breaks. This avoids empty pages after content edits.
- DOCX, Markdown, and JSON exports all derive from the same resume model.
- Strong privacy positioning and a clean template gallery.

**Limitations / why it was not cloned**

- The rendering stack is a vendored 7 MB copy of Reactive Resume with its own
  schema, font registry, and React-PDF primitives. Adopting it would replace
  this project's architecture rather than integrate with it.
- A CSS/DOM preview and a React-PDF export are two separate renderers; keeping
  them pixel-identical is difficult.
- Astro is a good choice for a content site but adds indirection for an
  application that is essentially one stateful editor.
- Several template layouts depend on the vendored PDF primitives.

**Adopted ideas**

- Template categories and evocative names, not copied designs.
- “Content flows; the renderer owns page breaks” instead of manual page groups.
- Client-only processing and privacy-first messaging.
- A read-only share page in the same visual language as the editor.

### 2.3 `hammad-bin-siddique/resumify`

**Stack:** one HTML file, one CSS file, vanilla JS, no build step. Nine
templates, live preview, custom fonts/colours, print-to-PDF.

**Strengths**

- The clearest pagination implementation of the four. `paginateBlocks()` puts
  blocks into fixed-height pages greedily and never splits a block, measuring
  with an off-screen probe whose width and padding match the visible sheet.
- The page height is derived from the actual sheet width (`width * 297 / 210`),
  so pagination stays correct at any zoom or breakpoint.
- The template CSS is compact and easy to understand; each template is mostly a
  set of CSS variables and a handful of layout rules.
- The “fit to one page” workflow is explained to the user, not hidden.

**Limitations / why it was not cloned**

- Vanilla DOM updates and duplicated template markup make a shared React data
  model hard to maintain at the scale required here.
- The data model is shallow (no per-entry IDs, no references, no custom
  sections) and cannot represent the requested section catalogue.
- Print-to-PDF only; no DOCX.
- No multi-resume library, no share links.

**Adopted ideas**

- Greedy block pagination with an off-screen probe and real sheet metrics.
- Never split a block; move it to the next page instead.
- Page height derived from A4 ratio, not hard-coded magic numbers in CSS.
- Template identity expressed through a small set of CSS variables and layout
  modifiers.

### 2.4 `awesome-resume-templates/html-resume-templates`

**Stack:** 20 hand-written HTML/CSS templates, no build step, a gallery page,
MIT licence. Categories include minimalist, modern sidebar, creative portfolio,
ATS-friendly, developer/tech, dark mode, timeline, elegant serif, corporate,
startup, academic, student, executive, infographic, gradient, print-optimised,
two-column compact, designer visual, freelancer/consultant, and RTL/multilingual.

**Strengths**

- The best visual vocabulary of the four. It covers the exact category range a
  product needs: ATS, executive, academic, creative, corporate, compact.
- Each template ships a real thumbnail, which makes the gallery honest.
- Print CSS is treated as a first-class part of each template.
- The executive, ATS-friendly, corporate, and two-column compact layouts are
  particularly useful references.

**Limitations / why it was not cloned**

- Static content: there is no data model, editor, conditional rendering, or
  pagination.
- Integrating a template means re-implementing its layout against our model, not
  dropping in the file.
- Some templates use fixed content widths and would not survive user-editable
  text without adaptation.
- The licence is MIT, but the collection is a showcase; wholesale copying would
  produce 20 inconsistent code styles.

**Adopted ideas**

- Category taxonomy and template naming discipline.
- Executive, ATS, corporate, and compact layout patterns.
- Thumbnails should show the real template, not an abstract wireframe.
- Print rules belong inside the template system, not in a separate stylesheet.

---

## 3. Feature comparison

| Capability | cvfree | resumv | resumify | html-resume-templates | Decision for KriCV |
| --- | --- | --- | --- | --- | --- |
| Data model | Zod resume document | Reactive Resume schema | Flat JS object | None | Own TypeScript discriminated union + tolerant normaliser |
| Templates | 14, mostly single column | 15, Reactive Resume PDF | 9, CSS variables | 20 static | 12 original templates across 7 categories |
| Live preview | DOM + fit-page | React-PDF iframe/canvas | DOM + greedy pages | None | DOM pages + measured greedy pagination |
| Pagination | Fit-to-page ruler | PDF overflow | Greedy blocks | CSS print | Entry-level greedy blocks, first-page header aware |
| PDF | Server Puppeteer | Client React-PDF | Browser print | Browser print | Browser print, A4, vector text |
| DOCX | Server `docx` | Server/client `docx` | No | No | Client `docx` |
| Photo | Upload + resize | Supported | Limited | Static images | Upload + client resize, template-aware placement |
| Multiple CVs | Server database | Local library (one resume) | No | No | Local library with create/duplicate/rename/delete |
| Sharing | Token route | Read-only route | No | Hosted gallery | `/cv/[slug]` + compressed portable hash |
| Privacy | Self-hosted server | Local-first | Local | Static | Fully local, no backend |

---

## 4. Licensing review

| Source | Licence | Obligations | Use here |
| --- | --- | --- | --- |
| cvfree | MIT | Keep copyright + permission notice for substantial portions | Ideas and architecture only; notice retained |
| resumv | MIT | Keep copyright + permission notice | Ideas only; no vendored code |
| Reactive Resume (vendored by resumv) | MIT, © 2026 Amruth Pillai | Keep notice if code is reused | Not reused; credited as an influence |
| resumify | MIT | Keep notice for substantial portions | Pagination idea re-implemented; notice retained |
| html-resume-templates | MIT | Keep notice for substantial portions | Layout research; no files copied |
| Fontsource packages | OFL / Apache per family | Keep font licences | Installed as packages, licences remain in `node_modules` |

No GPL, AGPL, or non-commercial code was found in the four repositories or in
the templates examined. No trademarked template names or brand assets are used.
Template names in KriCV are original.

MIT notice text retained in `THIRD_PARTY_NOTICES.md`:

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---

## 5. Architecture

### 5.1 Principles

1. **One document, many views.** Every template consumes the same
   `ResumeDocument`. Switching templates never touches content.
2. **Content and presentation are separate.** Sections are semantic data;
   design tokens and template metadata decide how they look.
3. **The browser owns the data.** No account, server, upload, or AI call is
   required. Autosave, the CV library, and published snapshots live in
   `localStorage`.
4. **One DOM source for preview and PDF.** The print stylesheet prints the same
   paginated pages the user sees, so page breaks and typography match.
5. **Fail soft.** Stored JSON from older versions is normalised field by field;
   unknown values fall back to defaults instead of breaking the editor.

### 5.2 Folder structure

```
app/
  page.tsx                 Editor entry
  cv/[username]/page.tsx   Read-only share route
  globals.css              UI theme, CV surface, template styles, print rules
components/
  editor/                  Editor shell, forms, panels, library, share modal
  preview/                 Pagination, page frame, template renderer, thumbnails
  share/                   Read-only viewer
  ui/                      Button, field, modal, toast primitives
lib/
  types.ts                 Discriminated section union and design model
  constants.ts             Templates, categories, palettes, limits
  defaults.ts              Sample resume and blank resume
  templates.ts             Template capability metadata and geometry
  fonts.ts                 Self-hosted font stacks
  storage.ts               Library, autosave, published snapshots, migration
  share.ts                 gzip + base64url portable payloads
  export-docx.ts           Word generation
  export-json.ts           JSON backup/import
  print.ts                 Print trigger
  utils.ts                 Dates, URLs, colours, strength score
```

### 5.3 Data model

```ts
type SectionKind =
  | "experience" | "education" | "projects" | "certifications"
  | "awards" | "volunteer" | "publications" | "references"
  | "skills" | "languages" | "custom";

type ResumeSection = EntriesSection | SkillsSection | CustomSection;
```

- `EntriesSection` covers chronological/content sections and carries
  `ResumeEntry[]` (`title`, `subtitle`, `location`, dates, `url`, `description`).
- `SkillsSection` covers both technical/soft skills and languages. Each skill has
  a 1–5 level, rendered as dots, bars, tags, or a level label.
- `CustomSection` is freeform multi-line text.
- `DesignSettings` holds typography, colours, page margin, section spacing,
  content spacing, layout override, header style, heading case, and photo
  placement.
- `ResumeMeta` holds the share slug.

The library wraps documents:

```ts
interface ResumeRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  document: ResumeDocument;
}
interface ResumeLibrary {
  activeId: string;
  records: ResumeRecord[];
}
```

### 5.4 Rendering and pagination pipeline

1. `buildRenderBlocks(document, layout)` turns a document into semantic blocks:
   header, summary, section starts, and individual entries. Entries become their
   own blocks so a long experience section can break cleanly across pages.
2. `pageGeometry(design, layout)` computes A4 content widths, side-column width,
   page padding, and the reduced height available under the page-one header.
3. `usePagination` renders the blocks inside an off-screen probe at the same
   widths and template classes as the real page. It measures each block and
   greedily fills pages:
   - never split a block;
   - add the section/content gap only between blocks;
   - page one in a sidebar layout has less column height because the full-width
     header sits above it;
   - main and side columns paginate independently; the page count is the larger
     of the two.
4. `PageStack` renders exact 794 × 1123 px A4 pages. Screen preview scales the
   stack to the available width and the user's zoom; print renders the same stack
   at 210 × 297 mm with one page per sheet.

This combines resumify's greedy probe with resumv's “flow, don't pre-group”
principle, and adds entry-level splitting plus first-page column geometry.

### 5.5 Template system

Each template is metadata plus CSS, not a separate copy of the resume markup:

```ts
interface TemplateDefinition {
  id, name, description, category, tag
  layout: "single" | "sidebar"
  headerSlot: "header" | "sidebar"   // where the identity block sits
  headerStyle: "left" | "center" | "banner"
  heading: "rule" | "boxed" | "plain" | "bar" | "underline"
  skills: "dots" | "bars" | "tags" | "inline"
  density: "compact" | "normal" | "airy"
  photo: boolean
  ats: boolean
}
```

Twelve templates cover the seven requested categories:

| Template | Category | Layout | Distinctive trait |
| --- | --- | --- | --- |
| Modern | Modern | Single | Accent rule, initial monogram, dotted skills |
| Professional | Professional | Single | Tinted header band, structured rules |
| Minimalist | Minimal | Single | Quiet type, contact column, hairline rules |
| Classic | Classic | Single | Centred serif-style header, small caps |
| Creative | Creative | Sidebar | Tinted sidebar, tag skills, monogram/photo |
| Executive | Executive | Single | Centred identity, double rules, formal spacing |
| ATS Clean | ATS-Friendly | Single | Plain headings, no graphics, comma skills |
| Corporate | Professional | Sidebar | Grey sidebar, bar skills, header band |
| Editorial | Creative | Single | Oversized name, numbered sections |
| Compact | ATS-Friendly | Sidebar | Dense type, bars, compact header |
| Tech | Modern | Sidebar | Mono accents, bracket headings, tags |
| Elegant | Executive | Single | Airy centred header, thin rules, small caps |

Template switching is metadata-only. The user's typography, colours, spacing,
photo, section order, and content persist.

### 5.6 Storage and sharing

- `vitae:library:v1` — the CV library and active document.
- `vitae:resume:v1` — legacy single-document key, read once for migration and
  written for compatibility.
- `vitae:published:v1:<slug>` — latest published snapshot for clean links.
- Share URL: `/cv/<slug>#d=z<base64url(gzip(json))>`. The hash makes the link
  portable across devices; the local snapshot makes a clean `/cv/<slug>` link
  work in the browser that published it.

### 5.7 Exports

- **PDF:** browser print dialog with `@page { size: A4; margin: 0 }`. The print
  tree is the same paginated page stack, so output is vector text with matching
  page breaks. A server-side Puppeteer or React-PDF pipeline was rejected to keep
  the app static and to avoid a second renderer.
- **DOCX:** `docx` generates a real Word document from the document model. It is
  intentionally an editable, single-column ATS-friendly rendition; Word cannot
  reproduce CSS sidebars or arbitrary web fonts exactly.
- **JSON:** the raw document for backup and import.

### 5.8 Validation and failure handling

- Stored data is normalised, clamped, and de-duplicated.
- Email and website fields show inline validation messages without blocking
  edits.
- Empty sections are omitted from the preview and exports.
- Storage quota failures surface as an error state and a toast; the editor keeps
  working in memory.
- Share links decode with a size and schema guard and show a friendly missing
  state.

---

## 6. Deliberately not adopted

- Server-side PDF via Puppeteer: incompatible with the static requirement.
- Reactive Resume's vendored PDF templates: would introduce a second rendering
  pipeline and a large schema.
- Tiptap rich text: a heavier editor dependency than the small custom,
  sanitized rich-text editor this project now uses.
- Authentication, database, AI tailoring, cover letters, and job-board
  integrations: outside the requested scope and would add backend dependencies.
- Copying the 20 static HTML templates: licence-compatible but architecturally
  wrong; their layout language informed original templates instead.

---

## 7. Implementation phases

1. Data layer: types, defaults, normalisation, library migration.
2. Preview engine: blocks, geometry, probe, pagination, A4 pages.
3. Template system: 12 templates, categories, real thumbnails.
4. Editor: personal details + photo, 11 section kinds, reordering, design
   controls, CV library.
5. Exports: print PDF, DOCX, JSON.
6. Sharing: portable hash + published snapshot + read-only viewer.
7. QA: typecheck, production build, browser interaction tests, print PDF
   inspection, mobile layout, migration test.

The build is considered done only when every control in the editor mutates the
document, persists, and is reflected in preview and exports.
