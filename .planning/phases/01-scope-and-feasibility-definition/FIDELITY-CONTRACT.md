# Format Fidelity Contract

## Canonical Export Model

Every selected message should normalize to:

- `id`: stable message identifier within the extracted page session.
- `platform`: source platform name.
- `role`: user, assistant, system, tool, or unknown.
- `blocks`: ordered content blocks.
- `sourceIndex`: original conversation order.

Supported block types:

- `paragraph`
- `heading`
- `list`
- `quote`
- `code`
- `table`
- `formula`
- `image`
- `divider`

## Markdown

Markdown export should preserve:

- Message order.
- Speaker labels.
- Paragraphs and headings.
- Lists and quotes.
- Fenced code blocks with language labels when known.
- Tables as Markdown tables when the structure is rectangular.
- Formulas as LaTeX-style inline or block text when available.

## PDF

PDF export should preserve:

- Readable page layout.
- Message grouping.
- Code block indentation.
- Tables with visible cell boundaries.
- Formulas as readable text or rendered math where available.
- Page breaks that do not split headings from immediately following content when feasible.

## Word

Word export should preserve:

- Message grouping.
- Headings and paragraph hierarchy.
- Code blocks as monospaced blocks.
- Tables as editable tables.
- Formulas as readable text when native equation conversion is unavailable.

## Long Image

Long-image export should preserve:

- Continuous vertical reading order.
- Message grouping and speaker labels.
- Code and table readability.
- Width suitable for social sharing and report screenshots.

## Fixture Requirements

Implementation phases should include fixtures for:

- Plain text conversation.
- Code-heavy conversation.
- Table-heavy conversation.
- Formula-heavy conversation.
- Mixed conversation containing headings, lists, quotes, code, table, and formula.
