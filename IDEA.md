# AI Conversation Export Browser Extension

## Product Direction

Build a browser extension for Chrome and Edge that turns AI chat conversations into high-fidelity exportable documents and shareable images.

The extension should support mainstream AI platforms, including:

- ChatGPT
- Gemini
- Doubao
- Yuanbao
- Wenxin Yiyan
- Grok

## Core Problem

AI conversations often contain valuable knowledge, code, tables, formulas, and structured reasoning, but they remain trapped inside chat platforms. Existing copy-paste, screenshot, and browser print workflows lose formatting, require manual cleanup, or make exported content hard to edit and reuse.

## Target Users

- Knowledge workers who use AI for research, writing, analysis, and planning.
- Product and technical workers who need to preserve AI-generated reasoning and code.
- Content creators who need to share AI conversation highlights on social media or in reports.
- Students, researchers, and operators who want reusable notes instead of raw chat logs.

## Product Vision

Users should be able to select only valuable parts of an AI conversation and export them into polished, reusable formats without manual reformatting.

## Required Capabilities

### Browser Support

- Chrome support.
- Edge support.
- Use a browser extension architecture compatible with Chromium-based browsers.

### AI Platform Support

- Extract conversation content from ChatGPT.
- Extract conversation content from Gemini.
- Extract conversation content from Doubao.
- Extract conversation content from Yuanbao.
- Extract conversation content from Wenxin Yiyan.
- Extract conversation content from Grok.

### Selection Workflow

- Allow users to select key messages from a conversation.
- Export only selected valuable content.
- Preserve message order and readable conversation structure.

### Export Formats

- Export to Markdown.
- Export to PDF.
- Export to Word.
- Export to long image for sharing.

### Format Fidelity

- Preserve code blocks and syntax highlighting where feasible.
- Preserve tables.
- Preserve formulas.
- Preserve headings, lists, quotes, and message hierarchy.
- Avoid requiring manual layout cleanup after export.

### Sharing

- Support one-click export.
- Support long-image output suitable for social media sharing and report screenshots.

## Product Constraints

- Do not support non-Chromium browsers in the initial product direction.
- Do not support Sogou or 360 browser in the current scoped browser target.
- Do not implement production code before GSD planning and Superpowers TDD execution.

## Success Criteria

- A user can select meaningful AI conversation messages and export them as a readable, high-fidelity document.
- Code blocks, tables, formulas, and structure are preserved well enough that manual reformatting is not the default workflow.
- The extension works in Chrome and Edge.
- The roadmap sequences broad platform and format support into verifiable phases without deleting the full product vision.
