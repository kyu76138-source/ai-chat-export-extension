# Project Rules

## Language

- Communicate with the user in Chinese by default.
- Use English for code, commands, filenames, variables, and function names.

## Project Goal

Build a Chrome and Edge browser extension that exports selected AI chat content from mainstream AI platforms into high-fidelity Word, PDF, Markdown, and long-image outputs.

Supported target platforms for the product vision include ChatGPT, Gemini, Doubao, Yuanbao, Wenxin Yiyan, and Grok.

## Current Phase Rule

- Do not write extension implementation code until a GSD phase plan exists.
- When implementation begins, follow Superpowers TDD: write a failing test first, verify it fails for the expected reason, then write the minimum production code to pass.

## Scope Discipline

- Preserve the full product vision unless the user explicitly descopes it.
- Use phases to sequence delivery; do not silently remove requested capabilities.
- Prefer small, verifiable increments inside each phase.

## Red Lines

Ask before:

- Deleting files or directories.
- Running git reset, git checkout, git revert, or destructive rollback commands.
- Modifying secrets, tokens, credentials, `.env`, CI/CD config, or system config.
- Installing global dependencies.
- Deploying, publishing packages, or publicly releasing content.

## Verification

- Planning artifacts must be internally consistent before implementation starts.
- Implementation work must include tests and explicit verification commands.
- If verification cannot be run, state what was not run and why.

## Deliverable Format

Final reports should include:

- Conclusion.
- Changes.
- Verification.
- Risks.
- Next step.
