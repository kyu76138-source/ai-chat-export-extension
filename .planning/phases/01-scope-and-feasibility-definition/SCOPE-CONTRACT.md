# Scope Contract

## Product

Chrome and Edge browser extension for exporting selected AI conversation content into reusable documents and shareable images.

## Browser Targets

- Chrome
- Edge

Both targets are Chromium-based and should share one extension codebase.

## AI Platform Targets

- ChatGPT
- Gemini
- Doubao
- Yuanbao
- Wenxin Yiyan
- Grok

## User Workflow

1. User opens a supported AI conversation page.
2. Extension detects whether the current page is a supported AI platform.
3. Extension shows selectable controls for conversation messages.
4. User selects valuable messages.
5. Extension builds a canonical export model from selected messages.
6. User chooses Markdown, PDF, Word, or long image.
7. Extension generates the chosen output without requiring manual layout cleanup as the default path.

## Privacy Expectations

- Conversation content should be processed locally by default.
- Exported content should be generated from explicit user selection.
- No remote upload is allowed unless a future phase explicitly designs, documents, and asks for it.

## Sequencing Rule

Sequencing delivery across phases is allowed. Silently removing requested platforms or formats is not allowed.
