# KriCV

**Create a clean, professional CV for free --- with privacy built in.**

KriCV is a browser-based CV and cover-letter builder. Choose from **31
templates**, customize your design, check your CV against a job
description, and export it as PDF, Word, or JSON.

**Private by default:** Your CV is saved in your browser. No account or
backend is required. Optional AI rewriting uses your own API key and
sends only the text you choose.

---

## Features

- **31 CV templates** across 10 design categories.
- **15 fonts** with live preview and typography controls.
- **Custom design:** colors, spacing, columns, headers, and A4/Letter
  page sizes.
- **ATS keyword matching** against a pasted job description.
- **Writing checks** for missing details and common writing issues.
- **PDF and Word import** with a review step.
- **PDF, DOCX, and JSON export.**
- **Multiple CVs** with autosave, undo/redo, and version history.
- **Backup and recovery** with optional automatic file backup.
- **Optional AI rewrite** using your own compatible API endpoint.

---

## Quick start

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/Krishnabhusal456/kricv-free-cv-maker.git
cd kricv-free-cv-maker
npm install
npm run dev
```

Open <http://localhost:3000>.

### Useful commands

```bash
npm run dev        # Start development server
npm run typecheck  # Check TypeScript
npm test           # Run tests
npm run build      # Create production build
npm start          # Run production build
```

Before deployment, set your public site URL:

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

---

## Pages

Route Purpose

---

`/` Homepage and feature overview
`/editor` CV editor
`/cover-letter` Cover-letter builder
`/privacy` Privacy information
`/terms` Terms of use
`/about` About KriCV
`/data-and-backups` Backup and recovery guide
`/cv/[username]` Read-only CV snapshot

---

## Templates and customization

KriCV includes 31 editable templates in categories such as Modern,
Professional, Technology, Creative, Classic, Minimal, Executive,
Elegant, ATS-Friendly, and Academic.

You can customize:

- Fonts, font size, and line spacing.
- Text, background, and accent colors.
- Page size (A4 or US Letter).
- Margins, section spacing, and content spacing.
- Header style, columns, and photo position.

The same CV content can be used across different templates.

---

## Editing your CV

Add and manage personal details, summaries, experience, education,
projects, skills, languages, certifications, awards, publications,
references, and custom sections.

You can also:

- Reorder, hide, rename, or remove sections.
- Add dates, locations, links, and bullet points.
- Format text with bold, italic, underline, and lists.
- Add a profile photo.
- Use writing examples and browser spellcheck.

Changes are automatically saved in your browser.

---

## ATS and writing tools

**ATS keyword matching:** Paste a job description to see matching and
missing keywords. The score is a guide, not a guarantee of passing an
ATS. Only include skills and experience you actually have.

**CV writing checks:** The local writing coach checks completeness and
flags common issues such as vague phrases, long bullets, repeated verbs,
and missing results. Your text is not sent anywhere for these checks.

**Optional AI rewrite:** Connect an OpenAI-compatible endpoint using
your own API key. Choose a passage and press **Send** to request a
rewrite. Review the result before applying it. Only the selected passage
is sent to your chosen provider.

---

## Import, export, and backups

- **Import:** Read selectable text from PDF and DOCX files in your
  browser. Review the extracted content before creating a new CV.
- **PDF:** Uses the browser print dialog. Choose **Save as PDF**.
- **Word:** Exports an editable `.docx` document with an ATS-friendly,
  single-column layout.
- **JSON:** Back up and restore one CV or your full CV library.
- **Snapshots:** Create a read-only local or portable link.

Automatic file backup is available in supported desktop Chrome and Edge
browsers.

---

## Privacy and data storage

KriCV is designed to work locally:

- CV data is stored in your browser's `localStorage`.
- There is no account system, application backend, or cloud sync.
- Importing, writing checks, and exporting happen in your browser.
- Files are uploaded nowhere by the app during normal use.
- AI rewriting sends the selected passage directly to the provider
  only after you press **Send**.

**Keep a backup:** Clearing browser data can delete your CVs and
history. Export an all-CV JSON backup regularly.

Portable snapshot links contain CV data in the URL. Treat them as
private documents. Hosted private sharing is not currently available.

---

## Tech stack

- Next.js and React
- TypeScript
- Tailwind CSS
- dnd-kit
- PDF.js and Mammoth
- `docx`
- Lucide icons
- Fontsource

### Project structure

```text
app/          # Pages and routes
assets/       # Template thumbnails and assets
components/   # Homepage, editor, preview, and UI
lib/          # CV model, storage, imports, exports, and utilities
docs/         # Research and design notes
```

---

## Testing

Run the main checks before deploying:

```bash
npm run typecheck
npm test
npm run build
```

The project includes tests for editing, templates, fonts, storage,
backups, import/export, history, and related features. Previous browser
checks also covered responsive layouts and PDF pagination.

---

## Known limitations

- PDF output depends on browser print settings.
- Word export is editable but does not exactly reproduce every visual
  template.
- ATS scores and writing checks are heuristic suggestions.
- Scanned PDFs, password-protected files, and legacy `.doc` files are
  not supported.
- Browser storage is limited and can be removed when site data is
  cleared.
- Automatic file backup requires a supported browser.
- Snapshot links are not hosted private-sharing links.
- KriCV does not currently provide accounts, cloud sync, or real-time
  collaboration.

---

## Third-party notices

KriCV uses open-source libraries and bundled fonts. See
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for dependency and
font licence information.

See [`docs/reference-analysis.md`](docs/reference-analysis.md) for
research notes and design decisions.
