# AI Conversation Export Extension

Chrome and Edge extension for exporting AI conversation messages to Word, PDF, Markdown, HTML, TXT, JSON, Excel, PPT, or long-image SVG.

## Supported Browser Targets

- Chrome
- Edge

## Supported AI Platform Targets

- ChatGPT
- Gemini
- Doubao
- Yuanbao
- Wenxin Yiyan
- Grok

## Build

```bash
npm run build
```

The unpacked extension is generated at:

```text
dist/
```

## Load In Chrome Or Edge

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable Developer mode.
3. Choose "Load unpacked".
4. Select the `dist/` directory.
5. Open a supported AI conversation page.
6. Use the in-page "导出单次对话" or "批量导出对话" buttons.
7. Or click the extension icon and choose "导出当前会话".

## Verify

```bash
npm run verify
```

This runs Node tests and rebuilds `dist/`.

## Current Output Notes

- Word exports as Word-compatible HTML with `.doc` extension.
- PDF exports as printable HTML.
- 高保真PDF exports as print-optimized HTML.
- Markdown exports as `.md`.
- HTML exports as `.html`.
- TXT exports as `.txt`.
- JSON exports the canonical conversation model.
- Excel exports as Excel-compatible HTML with `.xls` extension.
- PPT exports as PowerPoint-compatible HTML with `.ppt` extension.
- Long image exports as `.svg`.

## Privacy

The extension extracts content from the current tab and generates files locally. It does not upload conversation content to a remote service.
