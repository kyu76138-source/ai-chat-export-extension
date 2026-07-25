# AI Conversation Export Extension

## What This Is

This is a Chrome and Edge browser extension that helps users export selected AI conversation content from mainstream AI platforms into high-fidelity Word, PDF, Markdown, and long-image outputs. It is for knowledge workers, product and technical workers, researchers, students, and creators who need reusable documents instead of raw chat logs.

The product vision includes ChatGPT, Gemini, Doubao, Yuanbao, Wenxin Yiyan, and Grok.

## Core Value

Users can select valuable AI conversation content and export it as reusable, readable, high-fidelity documents without manual reformatting.

## Requirements

### Validated

(None yet - this project is in planning.)

### Active

- [ ] Support Chrome and Edge via a Chromium-compatible extension architecture.
- [ ] Extract structured conversation content from ChatGPT, Gemini, Doubao, Yuanbao, Wenxin Yiyan, and Grok.
- [ ] Let users select key messages and export only valuable content.
- [ ] Export selected content to Markdown, PDF, Word, and long image.
- [ ] Preserve code blocks, syntax highlighting where feasible, tables, formulas, headings, lists, quotes, and message hierarchy.
- [ ] Provide one-click export/share workflows once the selected content is ready.

### Out of Scope

- Non-Chromium browsers - the current browser target is Chrome and Edge.
- Sogou and 360 browser support - explicitly excluded from the current scoped browser target.
- Production implementation before phase planning - Superpowers TDD starts only after a GSD phase plan exists.

## Context

AI conversations increasingly contain reusable knowledge, technical reasoning, code, tables, formulas, and polished text. Existing copy-paste, screenshot, and browser print workflows are not reliable enough for knowledge management or reporting because they lose structure, require cleanup, or produce non-editable output.

The product should preserve the full requested vision while sequencing delivery into verifiable phases. Phase boundaries should reduce execution risk without silently deleting requested capabilities.

## Constraints

- **Browser compatibility**: Chrome and Edge only - both are Chromium-based, keeping the initial extension architecture focused.
- **Platform volatility**: AI platform DOM structures can change - extraction logic must be planned as platform-specific adapters with explicit verification.
- **Format fidelity**: Word, PDF, Markdown, and long image have different rendering constraints - fidelity expectations must be defined before implementation.
- **Workflow discipline**: No extension code before GSD planning and Superpowers TDD - implementation must start from failing tests.
- **Security and privacy**: Conversation content may be sensitive - export workflows must avoid unnecessary data retention or remote transmission unless explicitly designed and disclosed.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Target Chrome and Edge only | User explicitly narrowed browser support to Chrome and Edge. | - Pending |
| Preserve the full product vision | User corrected the earlier MVP narrowing and asked to follow the original requirements. | - Pending |
| Start with planning, not code | Current stage is direction/GSD context; Superpowers TDD applies only during implementation. | - Pending |

---
*Last updated: 2026-06-02 after project initialization*
