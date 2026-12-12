# KriCV

**Free CV Maker — Clean, Fast, Professional.**

A private, local-first CV builder for the browser. KriCV pairs thirty-one
editorial templates with a measured A4 preview, live design controls, fifteen
typefaces, ATS keyword matching, version history, multi-CV management, and PDF,
Word, and JSON export — with no account, no backend, and no AI service in the
loop.

Everything you type stays in `localStorage` on your own machine. The only time
data leaves the browser is when you choose to download a file or copy a share
link.

---

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the homepage, then choose
**Open editor** — or go straight to
[http://localhost:3000/editor](http://localhost:3000/editor).

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Marketing homepage with templates, features, and FAQ |
| `/editor` | The full local-first CV editor |
| `/cv/[username]` | Read-only published or portable share page |

```bash
npm run typecheck   # TypeScript, no emit
npm run build       # production build
npm start           # serve the production build
```

---

## What is included

### Thirty-one templates, ten categories

Every template is a real, data-driven layout rendered from the same document
model — not a screenshot or a static HTML file. The gallery shows live
thumbnails of the current CV in each template, with category filters and
name search.

| Template | Category | Character |
| --- | --- | --- |
| Modern | Modern | Confident two-column layout with a strong header |
| Tech | Technology | Sidebar-first, compact metadata, project friendly |
| Professional | Professional | Balanced single-column with clear hierarchy |
| Corporate | Professional | Conservative, structured, recruiter friendly |
| Institutional | Professional | Navy formality, labelled contacts, and ruled sections |
| Minimalist | Minimal | Generous whitespace and quiet typography |
| Classic | Classic | Traditional serif resume with ruled headings |
| Creative | Creative | Editorial sidebar with expressive accents |
| Editorial | Creative | Magazine-like headline and asymmetric rhythm |
| Executive | Executive | Authoritative, wide margins, senior-level tone |
| Elegant | Elegant | Refined serif display with restrained details |
| ATS Clean | ATS-Friendly | Plain, single-column, parser-safe structure |
| Compact | ATS-Friendly | Dense but readable single page for long histories |
| Classic Professional | Classic | Traditional centred name with clean ruled sections |
| Modern Sidebar | Modern | Dark sidebar for contact details and skills |
| Minimal ATS | ATS-Friendly | Plain single-column layout with simple rules |
| Executive Serif | Executive | Formal centred header with premium accent rules |
| Creative Accent | Creative | Full-width colour band with a right-hand panel |
| Compact One Page | Professional | Tight single-column layout for long histories |
| Corporate Blue | Professional | Solid banner header with confident section rules |
| Academic | Academic | Education-first structure for research and teaching |
| Swiss Grid | Modern | Strict typographic grid, oversized type, numbered sections |
| Timeline Pro | Professional | Continuous accent line connecting roles and study |
| Bold Typography | Modern | Display-scale banner and heavy section rhythm |
| Profile Focus | Professional | Portrait-led opening statement with a credentials-first flow |
| Infographic | Creative | Accent sidebar with level bars and an editorial main column |
| Developer | Technology | Project-first technical profile with code-like labels |
| Portfolio Showcase | Creative | Case-study cards that lead with selected projects |
| Asymmetric Split | Modern | Offset wide profile column and narrow credentials rail |
| Monochrome Editorial | Minimal | Black-and-white masthead and numbered magazine sections |
| Signature Elegance | Elegant | Ceremonial centred masthead with delicate double rules |

Each template has its own default layout, density, heading treatment, and
skills presentation. You can override the design from the Design tab without
changing your content.

### The 15-typeface system

Open **Design → Typography → Typeface** to see all fifteen families in one
dropdown, each option rendered in its own typeface. Selecting a family updates
the entire CV, the live preview, and the printed PDF immediately.

| Group | Families | Delivery |
| --- | --- | --- |
| Sans | Calibri | Local system font |
| Sans | Arial | Local system font |
| Sans | Helvetica | Local system font, Arial fallback |
| Sans | Roboto | Bundled |
| Sans | Open Sans | Bundled |
| Sans | Lato | Bundled (400/700 + italics) |
| Sans | Inter | Bundled — the default |
| Sans | Verdana | Local system font |
| Sans | Trebuchet MS | Local system font |
| Sans | Montserrat | Bundled |
| Serif | Georgia | Local system font |
| Serif | Garamond | EB Garamond fallback when absent |
| Serif | Cambria | Local system font |
| Serif | Times New Roman | Local system font |
| Serif | Merriweather | Bundled |

The picker supports typeahead, `Arrow`/`Home`/`End` navigation, `Enter` to
choose, and `Escape` to close. A “Default” badge marks Inter, and a **Use
Inter** action resets the selection. Saved CVs and JSON imports from older
versions are normalized automatically (`manrope → lato`, `lora →
merriweather`, `fraunces → georgia`, `jetbrains → inter`).

### Content editing

- Personal details, professional title, summary, and contact links.
- Profile photo upload with client-side resizing before storage.
- Twelve section choices in the Add menu: experience, education, projects,
  technical skills, soft skills, languages, certifications, awards, volunteer
  work, publications, references, and free-form custom sections.
- Add, rename, delete, hide, and reorder sections. Drag the handle, or focus it
  and press `Alt+ArrowUp` / `Alt+ArrowDown`.
- Add, edit, reorder, and remove entries inside each section, including
  bullet-style highlights, dates, locations, and URLs.
- Rich text for the summary, entry highlights, education details, project and
  certification notes, custom sections, and per-skill descriptions. The toolbar
  supports bold, italic, underline, bulleted and numbered lists, alignment, and
  safe web or email links. Keyboard shortcuts include `Ctrl+B`, `Ctrl+I`,
  `Ctrl+U`, `Ctrl+K`, `Ctrl+J`, `Ctrl+Shift+7`, and `Ctrl+Shift+8`.
- Per-skill and per-language display styles: template default, name only,
  name plus written level, progress bar, five dots, or hidden. Changing the
  style never changes the saved proficiency level.
- Skill and language levels rendered as dots or bars, per template.
- Built-in starting points for professional summaries and experience bullets.
  Pick a role, then replace the placeholders with your own results.
- Browser spellcheck in the rich-text editor and long-form fields.
- Autosave to the current browser, plus `Ctrl/Cmd+S` for an explicit save.

### ATS keyword matching

Paste a job description into the **ATS keyword match** card. KriCV extracts the
most repeated skills and phrases, compares them with your visible CV content,
and shows a match score with matched and missing terms. One click adds a missing
term to your skills section. The score is a prompting aid, not a guarantee —
only claim language you can honestly support.

### Version history

Autosaves create checkpoints in the current browser. Open the overflow menu and
choose **Version history** to preview, restore, delete, or clear checkpoints. Up to fifteen versions are kept per CV, snapshots taken close
together are coalesced, and profile photos are excluded from history to protect
the storage quota.

### Design controls

- Typeface, font size, line height, letter spacing.
- Text, background, accent, and secondary colors.
- Eight starting palettes: Ocean, Navy, Forest, Ink, Plum, Sand, Slate,
  Terracotta.
- Column mode: template default, single, or sidebar.
- Header style: template default, left, centered, or banner.
- Uppercase or title-case section headings.
- Photo position: template default, left, right, or hidden.
- Page margin, section spacing, and content spacing sliders.
- One-click reset to the template’s defaults.

### Preview and pagination

The preview is a real A4 page stack, not a scaled screenshot:

- A hidden probe measures every semantic block at the current font and design
  settings.
- A greedy layout pass fills pages without splitting an entry, repeating a
  section heading on continuation pages.
- The sidebar templates paginate both columns independently.
- A4 is rendered at 210 × 297 mm (about 794 × 1123 CSS pixels), with the same
  DOM and CSS used for print.
- Page navigation, zoom from 50% to 200%, and a live page count.
- Reflow is recalculated after web fonts load and on resize.

### Multi-CV library

- Create a blank CV, duplicate, rename, switch, or delete with confirmation.
- One sample CV is seeded on first run.
- The active document is autosaved, and the whole library survives a reload.
- Legacy single-document storage is migrated into the library automatically.

### Export and sharing

- **PDF** — opens the browser’s print dialog with A4 print CSS, the same
  paginated pages, and the selected font preloaded. Choose “Save as PDF”.
- **Word** — a genuinely editable `.docx` generated from the document model,
  with a single-column, ATS-friendly structure, the selected font name, rich
  bold/italic/underline runs, real hyperlinks, and native bullet and numbered
  lists.
- **JSON** — a complete, re-importable backup of the active CV.
- **Share** — publishes a read-only snapshot and offers two links:
  - a portable link with gzip-compressed document data in the URL hash, which
    works on another device;
  - a clean link that resolves from the published snapshot in this browser.
- The `/cv/[username]` page renders a read-only version with the same template
  and pagination, and prints cleanly.

### Responsive editing

On phones the editor switches between **Edit** and **Preview** panes without
horizontal scrolling. On desktop the two panes sit side by side. The top bar,
template gallery, font picker, dialogs, and export menus are all responsive.

---

## Architecture

```text
app/
  page.tsx                 marketing homepage
  editor/page.tsx          editor entry
  cv/[username]/page.tsx   read-only share page
  layout.tsx               fonts + metadata
components/
  home/                    homepage template preview wrapper
  site/                    shared brand lockup
  editor/                  editor shell, panels, font picker, dialogs
  preview/                 blocks, pages, pagination, shared styles
  share/                   read-only CV renderer
  ui/                      buttons, fields, modal, toast
lib/
  types.ts                 one document model
  constants.ts             templates, palettes, defaults
  fonts.ts                 15-family registry and legacy migration
  sections.ts              per-section editor metadata
  templates.ts             template rendering metadata
  storage.ts               normalization, library, published snapshots
  share.ts                 gzip URL encoding and decoding
  print.ts                 font preloading + print
  export-docx.ts           editable Word output
  export-json.ts           JSON backup
  defaults.ts              sample CV content
docs/
  reference-analysis.md    research, licensing, design rationale
```

Key decisions:

- **One document shape** drives the editor, preview, JSON, DOCX, print, and
  share pages.
- **Measurement, not guessing** determines page breaks. The preview and print
  output share the paginated DOM, so the page count in the browser matches the
  PDF.
- **No server** is required. Storage, encoding, image resizing, and exports are
  all client-side.
- **Sanitized rich text** is stored as HTML in the existing string fields.
  Legacy plain text is detected at render and upgraded on first edit. Only
  `p`, `div`, `br`, `strong`, `em`, `u`, `ul`, `ol`, `li`, and `a` -- plus
  alignment -- reach the preview, print output, or export, and links are
  restricted to `http(s)` and `mailto`.
- **Bundled web fonts** are self-hosted through Fontsource, so the CV does not
  depend on a third-party font CDN.

### Storage keys

| Key | Purpose |
| --- | --- |
| `vitae:library:v1` | All CV records plus the active record ID |
| `vitae:resume:v1` | Legacy single-document backup, kept in sync |
| `vitae:history:v1:<recordId>` | Autosaved checkpoints for one CV |
| `vitae:ats:v1:<recordId>` | Job description saved with the ATS checker |
| `vitae:published:v1:<slug>` | Read-only share snapshot for this browser |

### Share links at a glance

- `…/cv/jane-doe#d=z…` — self-contained, portable, can be long.
- `…/cv/jane-doe` — short, but only resolves where the snapshot was published.

Photos and long histories make portable URLs larger. If a chat app truncates
the link, use the downloaded PDF or JSON instead.

---

## Quality checks

The implementation was verified with type checking, a production build, and
three headless-Chrome suites:

| Suite | Result | Coverage |
| --- | --- | --- |
| Flow suite | 39/39 | Editing, sections, templates, design, export, share, pagination, stress CVs, mobile |
| Interaction suite | 22/22 | Gallery, filtering, zoom, pager, drag and keyboard reorder, rich text and shortcuts, links, lists, proficiency displays, save, migration |
| Font suite | 11/11 | All 15 options, preview fonts, persistence, reset, legacy IDs, print/PDF, mobile picker |

The stress test exercises a six-page CV, a five-page sidebar layout, and checks
that the printed PDF page count matches the preview. The homepage was checked at
320, 390, 768, 1024, and 1440px with no horizontal overflow; its CTAs and
template cards route to `/editor`, and the FAQ accordion opens correctly.

A Lighthouse audit of the editor reports **Accessibility 97**, **Best Practices
100**, and **SEO 100**. The remaining accessibility item is the small inline
contact links inside the A4 preview, which are rendered at document scale rather
than as app-sized controls.

```bash
npm run typecheck
npm run build
```

---

## Known limitations

- **PDF uses the browser print dialog.** The app supplies A4 print CSS and
  preloads fonts, but browser headers, footers, and scaling are user-controlled.
  Disable “Headers and footers” and set margins to none for the cleanest result.
- **DOCX is a faithful content rendition, not a pixel clone.** It is
  intentionally single-column and ATS-friendly; sidebar layouts, photos, and
  decorative rules are omitted. Rich text keeps bold, italic, underline, links,
  alignment, and native lists; progress bars and dots are written out as their
  saved proficiency label, or omitted when the style is name-only or hidden.
  Word may substitute a bundled font that is not installed locally.
- **Office fonts depend on the machine.** Calibri, Arial, Helvetica, Georgia,
  Garamond, Cambria, Times New Roman, Verdana, and Trebuchet MS are requested
  from the operating system; fallbacks keep the layout usable when absent.
- **Published share links are local.** A clean `/cv/slug` link only works in the
  browser that published it. Use the portable hash link to move a CV between
  devices.
- **Storage is per browser and finite.** Clearing site data removes the library,
  history, and saved job descriptions. Export JSON as a backup. Very large photos
  are rejected or resized to protect the storage quota.
- **ATS matching is a heuristic.** It compares repeated terms from a pasted job
  description with your visible CV text. It does not know synonyms, seniority,
  or recruiter intent, and a high score is not a guarantee of passing an ATS.
- **Version history is local and short.** Checkpoints live in this browser, keep
  up to fifteen versions per CV, and intentionally omit the profile photo.
- **No real-time collaboration, accounts, or cloud sync.** These are deliberate
  privacy and scope choices.
- **Pagination avoids splitting entries**, so a very long single entry can leave
  whitespace at the bottom of a page. Shorten the entry or adjust spacing.

---

## Third-party notices

KriCV is built with Next.js, React, dnd-kit, `docx`, Lucide, Tailwind CSS,
TypeScript, and Fontsource. Reference projects and font licences are recorded in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Research notes, including
what was adopted and rejected from each reference repository, are in
[`docs/reference-analysis.md`](docs/reference-analysis.md).
