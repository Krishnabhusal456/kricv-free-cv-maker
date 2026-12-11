<div align="center">

<img src="https://img.shields.io/badge/KriCV-Free%20CV%20Maker-2563EB?style=for-the-badge&logo=readme&logoColor=white" alt="KriCV — Free CV Maker" />

# KriCV

### Your experience. Your story. A better CV.

A free, private, browser-based CV builder with beautiful templates, live A4 preview, smart design controls, and flexible exports.

<p>
  <img src="https://img.shields.io/badge/100%25-Free-16A34A?style=flat-square" alt="Free" />
  <img src="https://img.shields.io/badge/12-CV%20Templates-7C3AED?style=flat-square" alt="12 CV templates" />
  <img src="https://img.shields.io/badge/15-Typefaces-0EA5E9?style=flat-square" alt="15 typefaces" />
  <img src="https://img.shields.io/badge/No-Account%20Required-64748B?style=flat-square" alt="No account required" />
  <img src="https://img.shields.io/badge/Privacy-Local%20First-059669?style=flat-square" alt="Local first" />
</p>

**No account. No subscription. No backend. Just build your CV.**

[Get started](#-get-started) · [Explore features](#-what-you-can-do) · [Templates](#-find-your-style) · [Tech stack](#-built-with)

</div>

---

## ✦ Meet KriCV

KriCV helps you create a professional CV without handing your personal information to an online service.

Choose a template, add your experience, adjust the design, and see your CV update in a real-time A4 preview. When you're ready, export it as PDF, editable Word, or JSON.

<blockquote>
  <strong>Privacy comes first.</strong><br/>
  Your CV is saved in your browser's local storage. KriCV does not require an account, backend, or AI service. Your information stays on your device unless you choose to download a file or share a link.
</blockquote>

## ✦ What you can do

<table>
  <tr>
    <td width="50%">
      <h3>🎨 Design your CV</h3>
      12 templates, 15 typefaces, seven color palettes, layout controls, spacing, and typography settings.
    </td>
    <td width="50%">
      <h3>✍️ Build your story</h3>
      Add experience, education, projects, skills, certifications, awards, and custom sections.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>📄 Preview every page</h3>
      See a measured A4 page layout with live pagination, page navigation, and zoom controls.
    </td>
    <td width="50%">
      <h3>🎯 Check job keywords</h3>
      Compare your CV with a job description and identify matching and missing keywords.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>🕘 Keep version history</h3>
      Restore earlier CV versions with local checkpoints for each document.
    </td>
    <td width="50%">
      <h3>📤 Export and share</h3>
      Download PDF, editable DOCX, JSON backups, or create a portable share link.
    </td>
  </tr>
</table>

## ✦ Find your style

Choose from 12 templates across seven categories.

| Template | Style | Best suited for |
|:--|:--|:--|
| **Modern** | Confident two-column layout | General professional profiles |
| **Tech** | Compact sidebar layout | Technical roles and projects |
| **Professional** | Balanced single-column | Traditional applications |
| **Corporate** | Structured and conservative | Corporate environments |
| **Minimalist** | Clean, spacious typography | Simple, focused CVs |
| **Classic** | Traditional serif styling | Conventional presentation |
| **Creative** | Expressive editorial sidebar | Creative profiles |
| **Editorial** | Magazine-inspired layout | Distinctive presentation |
| **Executive** | Wide margins and strong hierarchy | Senior-level profiles |
| **Elegant** | Refined serif details | Formal, polished presentation |
| **ATS Clean** | Plain, single-column structure | ATS-conscious applications |
| **Compact** | Dense but readable layout | Longer work histories |

Every template is powered by the same CV document model. Switch designs without rebuilding your content.

## ✦ Make it yours

### Typography

Choose from 15 typeface families.

| Sans-serif | Serif |
|:--|:--|
| Calibri | Georgia |
| Arial | Garamond |
| Helvetica | Cambria |
| Roboto | Times New Roman |
| Open Sans | Merriweather |
| Lato | |
| Inter | |
| Verdana | |
| Trebuchet MS | |
| Montserrat | |

### Design controls

- Seven palettes: Ocean, Forest, Ink, Plum, Sand, Slate, and Terracotta.
- Custom text, background, accent, and secondary colors.
- Font size, line height, and letter spacing.
- Single-column or sidebar layout.
- Header alignment and profile-photo position.
- Page margins, section spacing, and content spacing.
- Reset any template to its original design.

### Content tools

- Personal details, professional title, summary, and contact links.
- Profile photo upload with client-side resizing.
- 12 section types, including experience, education, projects, skills, languages, certifications, awards, volunteer work, publications, references, and custom sections.
- Rich text formatting, links, bullet lists, and numbered lists.
- Drag-and-drop and keyboard section reordering.
- Autosave and `Ctrl/Cmd + S` support.

## ✦ Export your work

| Format | Details |
|:--|:--|
| **PDF** | Print-ready A4 layout through your browser's print dialog. |
| **Word (.docx)** | Editable Word document with an ATS-friendly single-column structure. |
| **JSON** | Full CV backup that can be imported again. |
| **Portable link** | Encodes CV data into the URL hash for sharing across devices. |
| **Clean link** | Opens a snapshot saved in the browser that published it. |

<sub>Note: Word export prioritizes editable, ATS-friendly content over an exact visual copy of the selected template. Portable links may become long for CVs containing photos or extensive content.</sub>

## ✦ Get started

### Requirements

- Node.js **20 or newer**
- npm

### 1 — Clone the project

```bash
git clone https://github.com/Krishnabhusal456/kricv-free-cv-maker.git
cd kricv-free-cv-maker
```

### 2 — Install packages

```bash
npm install
```

### 3 — Run locally

```bash
npm run dev
```

### 4 — Open KriCV

| Page | Local URL |
|:--|:--|
| Homepage | http://localhost:3000 |
| CV Editor | http://localhost:3000/editor |

### Useful commands

```bash
npm run typecheck   # Check TypeScript
npm run build       # Build for production
npm start           # Run the production server
```

## ✦ Project structure

```text
kricv-free-cv-maker/
├── app/
│   ├── page.tsx                 # Homepage
│   ├── editor/page.tsx          # CV editor
│   ├── cv/[username]/page.tsx   # Read-only share page
│   └── layout.tsx               # App layout and fonts
├── components/
│   ├── home/                    # Homepage components
│   ├── site/                    # Shared brand components
│   ├── editor/                  # Editor, panels, dialogs
│   ├── preview/                 # Preview and pagination
│   ├── share/                   # Read-only CV renderer
│   └── ui/                      # Shared UI components
├── lib/
│   ├── types.ts                 # CV document model
│   ├── constants.ts             # Templates and palettes
│   ├── fonts.ts                 # Font registry
│   ├── sections.ts              # Section metadata
│   ├── templates.ts             # Template metadata
│   ├── storage.ts               # Browser storage
│   ├── share.ts                 # Share-link encoding
│   ├── print.ts                 # Print preparation
│   ├── export-docx.ts           # Word export
│   ├── export-json.ts           # JSON export
│   └── defaults.ts              # Sample CV
└── docs/
    └── reference-analysis.md    # Research and design notes
```

## ✦ Built with

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

Also uses **dnd-kit**, **docx**, **Lucide**, and **Fontsource**.

## ✦ Quality checks

The project has been checked with TypeScript, a production build, and headless Chrome test suites.

| Suite | Result |
|:--|--:|
| Flow tests | **39 / 39** |
| Interaction tests | **22 / 22** |
| Font tests | **11 / 11** |

Additional checks included multi-page CV pagination, print/preview page-count consistency, responsive homepage layouts, and Lighthouse audits.

| Lighthouse category | Score |
|:--|--:|
| Accessibility | **97** |
| Best Practices | **100** |
| SEO | **100** |

Run the checks locally:

```bash
npm run typecheck
npm run build
```

## ✦ Important notes

- **Your data is local:** CVs, history, and job descriptions are stored in this browser. Clearing site data removes them. Export JSON backups regularly.
- **No cloud sync:** KriCV currently has no accounts, cloud storage, or real-time collaboration.
- **ATS score is guidance:** Keyword matching does not understand synonyms or recruiter intent and cannot guarantee an ATS result.
- **PDF printing:** Disable browser headers and footers and use no margins for the cleanest output.
- **Clean share links:** Only resolve in the browser where the snapshot was published. Use portable links to share between devices.
- **DOCX layout:** Word export is intentionally single-column and may not reproduce decorative template elements.
- **Long entries:** Pagination keeps entries together, which can leave whitespace at the bottom of a page.

## ✦ Third-party notices

KriCV is built with open-source libraries and bundled fonts.

- [Third-party notices and licences](https://github.com/Krishnabhusal456/kricv-free-cv-maker/blob/main/THIRD_PARTY_NOTICES.md)
- [Reference analysis and design rationale](https://github.com/Krishnabhusal456/kricv-free-cv-maker/blob/main/docs/reference-analysis.md)

---

<div align="center">

### KriCV

**A clearer way to present your experience.**

Free to use. Built for simplicity. Designed with privacy in mind.

[Back to top](#kricv)

</div>
