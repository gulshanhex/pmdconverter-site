# Asset notices

This project's source code is released under the [MIT License](LICENSE). Third-party assets and dependencies retain their own licenses:

The site ships PDF.js 6.5.438 with its matching worker. Preserve its LICENSE and all resource-specific notices under `public/assets/pdfjs/`, including `cmaps/`, `standard_fonts/`, `iccs/`, and `wasm/`. Astro, Sharp, and other npm dependencies retain their respective licenses.

The 22 blank publication templates and the image-layout skeleton come from the supplied PageMaker project samples. The size catalog and integrity manifest identify the bytes used by the converter. Adobe PageMaker is an Adobe product. The application installer is a separate product.

## Word conversion

Word conversion bundles `@quirekit/lit-doc` 0.3.2 (MIT), `docx-preview` 0.4.1 (Apache-2.0), `html-to-image` 1.11.13 (MIT), `pdf-lib` 1.17.1 (MIT), JSZip 3.10.1 (MIT/GPLv3 dual license, used under MIT), fflate 0.8.3 (MIT), and Noto Sans Devanagari from Fontsource 5.2.8 (SIL Open Font License 1.1). Distributable license and upstream notices are retained in `public/assets/word/`. npm dependencies also retain their own package notices.

The browser test fixture `test/fixtures/word-native.doc` is the Word-authored `chinese-basic.doc` from the MIT-licensed [QuireKit lit-doc fixture directory](https://github.com/quirekit/quirekit/tree/main/packages/lit-doc/src/testing/fixtures/word-mac). Other Word/PDF/image fixtures are generated acceptance samples with no private user content. Legacy Word conversion may approximate unsupported features; text-only recovery is rejected to avoid silently discarding tables and images.
