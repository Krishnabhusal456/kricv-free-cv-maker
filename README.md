# KriCV

**Free CV Maker — Clean, Fast, Professional.**

A private, local-first CV builder for the browser. KriCV pairs thirty-one
editorial templates with a measured A4 preview, live design controls, fifteen
typefaces, ATS keyword matching, version history, undo/redo, multi-CV management,
optional automatic file backups, and PDF, Word, and JSON export — with no
account, no backend, and no AI service in the loop.

Everything you type stays in `localStorage` on your own machine. The only time
data leaves the browser is when you choose to download a file, connect a backup
file you control, or copy a local snapshot link. Private, expiring share links
are not available yet.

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
| `/cover-letter` | Guided local-first cover-letter maker |
| `/privacy` | Plain-English privacy and data-handling page |
| `/terms` | Plain-English terms for using the app |
| `/about` | Product principles and design approach |
| `/data-and-backups` | Where data lives, backups, undo, and recovery |
| `/cv/[username]` | Read-only local or portable snapshot page (private hosted links coming later) |

```bash
npm run typecheck   # TypeScript, no emit
npm test            # storage, history, undo, and backup unit tests
npm run build       # production build
npm start           # serve the production build
```

Before deploying, set `NEXT_PUBLIC_SITE_URL` to the public origin (for example,
`https://kricv.example`) so canonical, Open Graph, and Twitter image URLs resolve
correctly. It defaults to `http://localhost:3000` for local use.

---

## What is included

### Thirty-one templates, ten categories

Every template is a real, data-driven layout rendered from the same document
model — not a screenshot or a static HTML file. The editor gallery shows live
thumbnails of the current CV in each template, with category filters and name
search. The marketing homepage uses pre-rendered thumbnails instead, so it does
not ship the CV renderer to every visitor.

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

### Version history and undo

Autosaves create checkpoints in the current browser. Open the overflow menu and
choose **Version history** to preview, restore, delete, or clear checkpoints. Up
to fifteen versions are kept per CV, snapshots taken close together are
coalesced, and profile photos are excluded from history to protect the storage
quota. Restoring a checkpoint first saves the version being replaced, so the
restore itself can be undone.

The editor toolbar shows the last save time and offers document-level undo and
redo. Typing within an 800 ms window is grouped into one step; structural
changes such as adding a section or switching a template start a new step
immediately. Text fields keep their native undo while focused; the toolbar and
<kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd>
operate on the document.

### Backups and recovery

- **Single-CV JSON** — an active-CV backup from the Export menu.
- **All-CV JSON** — the whole library, including every record and its design
  settings, from **Backup & recovery** or the overflow menu.
- **Import** — both formats are detected automatically. Imports are added as new
  CVs, never overwriting the open one.
- **Automatic file backup** — in desktop Chrome and Edge, connect a JSON file
  and KriCV writes the library after local autosaves. The browser grants file
  permission; nothing is uploaded. Safari and Firefox keep the manual downloads.
- **Reminders** — a quiet banner appears after a week without a backup, or two
  weeks after the last one. “Not now” hides it for three days.
- **Failure handling** — a full quota shows a banner with download, free-history,
  and retry actions. Unreadable saved data is preserved under a separate local
  key before a sample CV opens, and the raw copy can be downloaded for
  inspection.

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
- The active document is autosaved after 550 ms, and the whole library survives
  a reload with a saved-time indicator.
- Legacy single-document storage is migrated into the library automatically.
- Single-CV and whole-library JSON backups can both be imported.

### Export and local snapshots

- **PDF** — opens the browser’s print dialog with A4 print CSS, the same
  paginated pages, and the selected font preloaded. Choose “Save as PDF”.
- **Word** — a genuinely editable `.docx` generated from the document model,
  with a single-column, ATS-friendly structure, the selected font name, rich
  bold/italic/underline runs, real hyperlinks, and native bullet and numbered
  lists.
- **JSON** — a complete, re-importable backup of the active CV, plus a
  whole-library backup from Backup & recovery.
- **Snapshot** — creates a read-only preview without uploading anything:
  - a portable link with gzip-compressed document data in the URL hash, which
    opens on another device but should be treated like the CV itself;
  - a clean link that resolves only from the local snapshot in this browser.
- Private share links with automatic expiry are **coming soon**. Until then,
  the landing page, FAQ, and privacy page do not claim that hosted sharing is
  available.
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
  cover-letter/page.tsx    cover-letter maker entry
  privacy/page.tsx         privacy page
  terms/page.tsx           terms page
  about/page.tsx           product principles
  data-and-backups/page.tsx local data and backup guide
  cv/[username]/page.tsx   read-only snapshot page
  og/route.tsx             generated Open Graph image
  layout.tsx               fonts, metadata, and social cards
assets/
  templates/               pre-rendered homepage template thumbnails
  og/                      font used by the generated social card
components/
  home/                    homepage thumbnails, ATS mock, and social proof
  site/                    shared header, footer, brand, and info-page shell
  editor/                  editor shell, panels, font picker, dialogs
  preview/                 blocks, pages, pagination, shared styles
  share/                   read-only CV snapshot renderer
  ui/                      buttons, fields, modal, toast
lib/
  types.ts                 one document model
  constants.ts             templates, palettes, defaults
  fonts.ts                 15-family registry and legacy migration
  sections.ts              per-section editor metadata
  templates.ts             template rendering metadata
  template-thumbnails.ts   static image imports for the homepage
  metadata.ts              canonical URL and Open Graph helpers
  og-image.tsx             server-rendered 1200×630 social card
  storage.ts               normalization, library, snapshots, quota/corruption handling
  history.ts               coalesced checkpoints and pruning
  undo.ts                  document-level undo/redo stack
  backup.ts                backup metadata and reminder thresholds
  file-backup.ts           File System Access API + IndexedDB handle storage
  share.ts                 gzip URL encoding and decoding
  print.ts                 font preloading + print
  export-docx.ts           editable Word output
  export-json.ts           single-CV and whole-library JSON backup/import
  social-proof.ts          empty, permission-only testimonial slots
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
- **Marketing thumbnails are static images**, imported at build time from
  `assets/templates`. The homepage only preloads the central hero template;
  the gallery and the two angled side cards load lazily.
- **Heavy editor links do not prefetch** from the marketing site. This keeps the
  initial JavaScript bundle focused on the homepage instead of downloading the
  PDF, Word, and template-editor chunks in the background.
- **The editor has a no-JavaScript fallback.** If scripts are disabled, a
  `<noscript>` style hides the app shell and shows a plain explanation with
  links back to the homepage and the data guide.
- **A save failure never discards work.** Storage results distinguish a full
  quota from blocked or unknown storage, the editor keeps the unsaved library in
  memory, and a banner offers an immediate all-CV download. Unreadable stored
  JSON is copied to a separate key before any fresh state replaces it.
- **Automatic file backup is optional and Chromium-only.** It uses the File
  System Access API and stores only the chosen file handle in IndexedDB. The CV
  JSON is written to the user's file after each local autosave; no server is
  involved.

### Storage keys

| Key | Purpose |
| --- | --- |
| `vitae:library:v1` | All CV records plus the active record ID |
| `vitae:resume:v1` | Legacy single-document backup, kept in sync |
| `vitae:history:v1:<recordId>` | Autosaved checkpoints for one CV |
| `vitae:ats:v1:<recordId>` | Job description saved with the ATS checker |
| `vitae:published:v1:<slug>` | Read-only local snapshot for this browser |
| `kricv:backup-meta:v1` | Last backup, reminder dismissal, file-backup setting |
| `vitae:corrupt-backup:v1:<label>:<timestamp>` | Raw unreadable saved data kept for recovery |

Automatic file backup stores the chosen file handle in IndexedDB (`kricv-file-backup`)
so the connection can survive a reload. It never stores CV content there.

### Snapshot links at a glance

- `…/cv/jane-doe#d=z…` — self-contained, portable, can be long, and contains the
  CV data in the URL. Treat it like the document itself.
- `…/cv/jane-doe` — short, but only resolves from the snapshot saved in this
  browser.

Photos and long histories make portable URLs larger. If a chat app truncates
the link, use the downloaded PDF or JSON instead. Private, expiring share links
are not available yet; do not describe a local snapshot as hosted sharing.

---

## Quality checks

The implementation was verified with type checking, a production build, and
three headless-Chrome suites:

| Suite | Result | Coverage |
| --- | --- | --- |
| Flow suite | 39/39 | Editing, sections, templates, design, export, local snapshots, pagination, stress CVs, mobile |
| Interaction suite | 22/22 | Gallery, filtering, zoom, pager, drag and keyboard reorder, rich text and shortcuts, links, lists, proficiency displays, save, migration |
| Font suite | 11/11 | All 15 options, preview fonts, persistence, reset, legacy IDs, print/PDF, mobile picker |

The stress test exercises a six-page CV, a five-page sidebar layout, and checks
that the printed PDF page count matches the preview. The homepage was checked at
320, 390, 768, 1024, and 1440px with no horizontal overflow; its CTAs and
template cards route to `/editor`, and the FAQ accordion opens correctly.

A Lighthouse audit of the homepage and editor reports **Accessibility 100**,
**Best Practices 100**, and **SEO 100**. On the homepage, pre-rendered template
thumbnails and disabled editor-route prefetching cut initial JavaScript from
roughly 1,038 KB to 474 KB decoded and DOM nodes from roughly 1,659 to 579.
The seven static thumbnails add about 194 KB of images, but the prefetch saving
keeps total transfer close to the old live-preview baseline. The `/editor`
no-JavaScript fallback was also checked with scripts disabled in headless
Chrome.

```bash
npm run typecheck
npm test
npm run build
```

The unit suite uses `node:test` through `tsx` and covers storage normalization,
quota detection, corrupt-data preservation, legacy migration, whole-library
backup round-trips, history coalescing and pruning, undo/redo stack behaviour,
backup reminder thresholds, and metadata normalization.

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
- **Snapshot links are local or portable, not hosted.** A clean `/cv/slug` link
  only works in the browser that saved the snapshot. A portable hash link moves
  a CV between devices, but it contains the CV data in the URL and is not a
  private share service. Private, expiring links are planned.
- **Storage is per browser and finite.** Clearing site data removes the library,
  history, backups metadata, and saved job descriptions. Download an all-CV JSON
  backup before clearing data. Very large photos are rejected or resized to
  protect the storage quota.
- **Automatic file backup depends on the browser.** It requires the File System
  Access API (desktop Chrome and Edge). The browser may ask for permission again
  after a restart, and the backup file is plain, unencrypted JSON — protect it
  like the CV itself. Manual JSON downloads work everywhere.
- **Undo is document-level, not in-field.** While a text field is focused, the
  browser's native text undo takes precedence. The toolbar and Ctrl+Z outside an
  input undo the last document step.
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
TypeScript, and Fontsource. `tsx` runs the Node test files during development.
Reference projects and font licences are recorded in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Research notes, including
what was adopted and rejected from each reference repository, are in
[`docs/reference-analysis.md`](docs/reference-analysis.md).
