# Roadmap: AI Conversation Export Extension

## Overview

This roadmap preserves the full product vision while sequencing risk from definition to implementation. Phase 1 defines scope, fidelity standards, extraction risks, and validation criteria. Later phases build the Chrome/Edge extension foundation, selection and export workflows, multi-platform adapters, and advanced Word/long-image sharing.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Scope and Feasibility Definition** - Define the product contract, fidelity standards, extraction risks, and implementation sequencing.
- [ ] **Phase 2: Chrome and Edge Extension Foundation** - Establish the Chromium extension shell and first AI platform extraction adapter.
- [ ] **Phase 3: Selection and Core Export Workflow** - Let users select messages and export high-fidelity Markdown/PDF content.
- [ ] **Phase 4: Multi-Platform Extraction Coverage** - Add extraction adapters for Gemini, Doubao, Yuanbao, Wenxin Yiyan, and Grok.
- [ ] **Phase 5: Word, Long Image, and Sharing Workflows** - Add Word export, long-image export, and one-click sharing-ready outputs.

## Phase Details

### Phase 1: Scope and Feasibility Definition
**Goal**: Produce a clear product and engineering contract for the Chrome/Edge AI conversation export extension before writing implementation code.
**Depends on**: Nothing (first phase)
**Requirements**: [BROW-03, PLAT-01, PLAT-02, PLAT-03, PLAT-04, PLAT-05, PLAT-06, EXPT-01, EXPT-02, EXPT-03, EXPT-04, FIDL-01, FIDL-02, FIDL-03, FIDL-04, FIDL-05]
**Success Criteria** (what must be TRUE):
  1. The supported browser and platform scope is explicitly documented.
  2. Format fidelity expectations are defined for code, tables, formulas, hierarchy, Word, PDF, Markdown, and long image.
  3. The extraction strategy names platform-specific risks and verification methods.
  4. The implementation order preserves the full product vision without silently deleting requested capabilities.
**Plans**: TBD

Plans:
- [ ] 01-01: Define product scope, user workflow, and success criteria.
- [ ] 01-02: Define format fidelity contract and export acceptance checks.
- [ ] 01-03: Define platform extraction adapter strategy and risk map.

### Phase 2: Chrome and Edge Extension Foundation
**Goal**: Create the tested Chromium extension foundation and first platform extraction adapter.
**Depends on**: Phase 1
**Requirements**: [BROW-01, BROW-02, BROW-03, PLAT-01]
**Success Criteria** (what must be TRUE):
  1. The extension can run in Chrome and Edge.
  2. The extension can identify and read structured ChatGPT conversation content.
  3. The extension foundation is covered by failing-first tests before production code.
**Plans**: TBD

Plans:
- [ ] 02-01: Build extension shell and browser compatibility baseline.
- [ ] 02-02: Build first AI platform extraction adapter.

### Phase 3: Selection and Core Export Workflow
**Goal**: Let users select valuable messages and export selected content to Markdown and PDF with core fidelity preserved.
**Depends on**: Phase 2
**Requirements**: [SELC-01, SELC-02, SELC-03, SELC-04, EXPT-01, EXPT-02, FIDL-01, FIDL-02, FIDL-03, FIDL-04, FIDL-05]
**Success Criteria** (what must be TRUE):
  1. User can select individual conversation messages.
  2. Export includes selected messages only and preserves order.
  3. Markdown and PDF outputs preserve code blocks, tables, formulas, and hierarchy according to the Phase 1 fidelity contract.
**Plans**: TBD

Plans:
- [ ] 03-01: Build selection state and selected-message export model.
- [ ] 03-02: Build Markdown export.
- [ ] 03-03: Build PDF export and fidelity checks.

### Phase 4: Multi-Platform Extraction Coverage
**Goal**: Extend extraction support to Gemini, Doubao, Yuanbao, Wenxin Yiyan, and Grok.
**Depends on**: Phase 3
**Requirements**: [PLAT-02, PLAT-03, PLAT-04, PLAT-05, PLAT-06]
**Success Criteria** (what must be TRUE):
  1. Each target platform has a named extraction adapter.
  2. Each adapter has platform-specific tests or fixtures for expected conversation structures.
  3. Adapter failures are visible and diagnosable instead of silently producing bad exports.
**Plans**: TBD

Plans:
- [ ] 04-01: Add Gemini and Grok extraction adapters.
- [ ] 04-02: Add Doubao, Yuanbao, and Wenxin Yiyan extraction adapters.
- [ ] 04-03: Add adapter regression fixtures and failure reporting.

### Phase 5: Word, Long Image, and Sharing Workflows
**Goal**: Add Word export, long-image export, and sharing-ready one-click output workflows.
**Depends on**: Phase 4
**Requirements**: [EXPT-03, EXPT-04, SHAR-01, SHAR-02]
**Success Criteria** (what must be TRUE):
  1. User can export selected content to Word.
  2. User can export selected content as a long image.
  3. One-click export/share workflows produce outputs ready for reports or social sharing.
**Plans**: TBD

Plans:
- [ ] 05-01: Build Word export.
- [ ] 05-02: Build long-image export.
- [ ] 05-03: Build one-click sharing-ready workflow.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Scope and Feasibility Definition | 0/3 | Not started | - |
| 2. Chrome and Edge Extension Foundation | 0/2 | Not started | - |
| 3. Selection and Core Export Workflow | 0/3 | Not started | - |
| 4. Multi-Platform Extraction Coverage | 0/3 | Not started | - |
| 5. Word, Long Image, and Sharing Workflows | 0/3 | Not started | - |
