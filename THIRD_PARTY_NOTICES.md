# Third-party notices

KriCV is an original implementation. The repositories below were read as design
and engineering research; no source files were copied. Their notices are kept
here with gratitude. Font software and npm dependencies are listed separately.

This file is informational and does not modify any licence. The authoritative
licence text for each installed package is the licence file shipped inside its
directory under `node_modules/`.

---

## 1. Reference projects (research and inspiration)

| Project | Licence | What informed KriCV |
| --- | --- | --- |
| [`samuelbelo/cvfree`](https://github.com/samuelbelo/cvfree) | MIT | Single document model, section cards, photo resizing, template metadata, measuring pass |
| [`liusha-com/resumv`](https://github.com/liusha-com/resumv) | MIT | Client-side pagination, page-fitting ideas, template range |
| [`hammad-bin-siddique/resumify`](https://github.com/hammad-bin-siddique/resumify) | MIT | Compact editor layout, plain-JS simplicity, print discipline |
| [`awesome-resume-templates/html-resume-templates`](https://github.com/awesome-resume-templates/html-resume-templates) | MIT | Category taxonomy, template naming, executive/ATS/corporate layout language |

`resumv` vendors a pinned copy of
[Reactive Resume](https://github.com/AmruthPillai/Reactive-Resume) (MIT,
Copyright © 2026 Amruth Pillai), which was reviewed indirectly for PDF and
pagination schema context.

### MIT licence

Copyright (c) 2026 cvfree.io contributors  
Copyright (c) 2026 liusha-com and Resumv contributors  
Copyright (c) 2026 Hammad  
Copyright (c) 2026 Awesome HTML Resume Templates contributors  
Copyright (c) 2026 Amruth Pillai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 2. Font software

### Bundled CV families

These families are self-hosted through Fontsource so the editor, preview, and
PDF do not depend on a font CDN. All are licensed under the SIL Open Font
License 1.1.

| Family | Fontsource package | Copyright notice |
| --- | --- | --- |
| Inter | `@fontsource-variable/inter` | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) |
| Roboto | `@fontsource-variable/roboto` | Copyright 2011 The Roboto Project Authors (https://github.com/googlefonts/roboto-classic) |
| Open Sans | `@fontsource-variable/open-sans` | Copyright 2020 The Open Sans Project Authors (https://github.com/googlefonts/opensans) |
| Lato | `@fontsource/lato` | Copyright (c) 2010–2011 by tyPoland Lukasz Dziedzic (team@latofonts.com), with Reserved Font Name “Lato” |
| Merriweather | `@fontsource-variable/merriweather` | Copyright 2024 The Merriweather Project Authors (https://github.com/EbenSorkin/Merriweather4), with Reserved Font Name “Merriweather” |
| Montserrat | `@fontsource-variable/montserrat` | Copyright 2011 The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat) |
| EB Garamond | `@fontsource-variable/eb-garamond` | Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12) |

EB Garamond is bundled as the fallback for the “Garamond” choice when a local
Garamond installation is absent. The family is requested by name, and the CSS
stack falls through to EB Garamond.

### Bundled interface families

The app shell uses two additional OFL families, not offered as CV choices:

| Family | Fontsource package | Copyright notice |
| --- | --- | --- |
| Fraunces | `@fontsource-variable/fraunces` | Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces) |
| JetBrains Mono | `@fontsource-variable/jetbrains-mono` | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) |

### Social card

The generated Open Graph image at `/og` uses a Geist Regular TTF, copied from
the `next` package’s compiled `@vercel/og` assets. Geist is also licensed under
the SIL Open Font License 1.1.

| Family | Source | Copyright notice |
| --- | --- | --- |
| Geist | `next/dist/compiled/@vercel/og` | Copyright (c) 2023 Vercel, in collaboration with basement.studio |

### System typefaces (not distributed)

Calibri, Arial, Helvetica, Georgia, Garamond, Cambria, Times New Roman,
Verdana, and Trebuchet MS are requested from the user’s operating system. No
font files for these families are included in this repository. Their names are
trademarks of their respective owners, including Microsoft Corporation and
Monotype Imaging Inc. Helvetica falls back to Arial on systems that do not have
it; Garamond falls back to EB Garamond.

### SIL Open Font License 1.1

The following licence applies to every bundled font family listed in this
section.

```text
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

Documents you create with these fonts are not covered by the OFL.

---

## 3. Direct npm dependencies

Versions are resolved in `package-lock.json`.

| Package | Licence | Copyright / notes |
| --- | --- | --- |
| `next` | MIT | Copyright (c) 2025 Vercel, Inc. |
| `react`, `react-dom` | MIT | Copyright (c) Meta Platforms, Inc. and affiliates |
| `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | MIT | Copyright (c) 2021 Claudéric Demers |
| `docx` | MIT | Copyright (c) 2016 Dolan |
| `pdfjs-dist` | Apache-2.0 | Copyright 2012 Mozilla Foundation |
| `mammoth` | BSD-2-Clause | Copyright (c) 2013, Michael Williamson |
| `tailwindcss`, `@tailwindcss/postcss` | MIT | Copyright (c) Tailwind Labs, Inc. |
| `lucide-react` | ISC | Copyright (c) 2026 Lucide Icons and Contributors |
| `typescript` | Apache-2.0 | Copyright (c) Microsoft Corporation |
| `@fontsource/*` packages | OFL-1.1 | Font software notices are listed in section 2 |

### MIT licence

The MIT text in section 1 applies to the MIT-licensed packages above, with
their respective copyright holders.

### ISC licence

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

### Apache License 2.0

TypeScript is licensed under the Apache License, Version 2.0. The full text is
available at <https://www.apache.org/licenses/LICENSE-2.0> and in
`node_modules/typescript/LICENSE.txt`.

PDF.js (`pdfjs-dist`) is also licensed under the Apache License, Version 2.0,
Copyright 2012 Mozilla Foundation. Its full licence text is in
`node_modules/pdfjs-dist/LICENSE`.

### BSD 2-Clause licence

`mammoth` is licensed under the BSD 2-Clause licence:

```text
Copyright (c) 2013, Michael Williamson
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

---

## 4. Notes

- The application does not send CV data to any third-party service.
- PDF export uses the browser’s own print-to-PDF pipeline; DOCX export uses the
  `docx` package locally.
- PDF and DOCX import run PDF.js and mammoth locally in the browser. Chosen files
  are read from disk and are not uploaded.
- Some transitively installed packages carry their own licences. Their notices
  remain in their directories under `node_modules/` and are not reproduced here.
