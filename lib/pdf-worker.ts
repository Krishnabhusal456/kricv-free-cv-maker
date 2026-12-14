// Bundlers turn this module into a dedicated worker chunk. Keeping the PDF.js
// worker import behind a local file avoids relying on package-path URLs, which
// are not guaranteed to be emitted by Turbopack.
import "pdfjs-dist/build/pdf.worker.min.mjs";
