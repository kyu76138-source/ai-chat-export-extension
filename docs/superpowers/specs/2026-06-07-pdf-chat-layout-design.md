# PDF Chat Layout Design

## Goal

Fix PDF export so it never opens as a visually blank print page and preserves complete selected conversation content with readable chat-style layout and paragraph spacing.

## Problem

The current PDF export returns printable HTML by reusing the Word HTML renderer and injecting `window.print()`. In Chrome print preview this can produce a mostly blank first page or crowded long text because the document is not optimized as a print artifact. The export must instead render a dedicated PDF/print document that contains all selected messages and uses stable print CSS.

## Approach

Keep the current no-dependency export model. `pdf` and `pdf-print` will still download printable HTML, but both will use a dedicated PDF renderer instead of patching Word HTML. The renderer will output:

- Title and metadata at the top.
- One `section.chat-message` per exported message.
- Role labels with user/assistant visual distinction.
- Paragraph blocks split into readable paragraphs.
- Preserved code blocks, tables, formulas, quotes, and lists.
- Print CSS with A4 page margins, readable width, Chinese font stack, and natural pagination.

## Data Flow

`createExportFile(documentModel, "pdf")` and `createExportFile(documentModel, "pdf-print")` call `renderPdfHtml(documentModel, mode)`. The same renderer logic is mirrored in `src/content/content.js`, because the actual extension content script contains an inline copy of the export pipeline.

## Success Criteria

- PDF HTML contains the exported conversation body, not only document title and metadata.
- Long Chinese paragraphs are split around punctuation and numbered section markers.
- Print CSS includes A4 page settings and no oversized top whitespace.
- Both shared exporter and content-script exporter expose the same PDF layout contract.
- `npm test` and `npm run build` pass.
