import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { getPlatformCatalog } from "../src/platforms/catalog.js";

const contentSource = readFileSync("src/content/content.js", "utf8");
const manifest = JSON.parse(readFileSync("src/manifest.json", "utf8"));
const popupHtml = readFileSync("src/popup/index.html", "utf8");

describe("extension source contracts", () => {
  it("keeps popup and manifest names consistent", () => {
    assert.equal(manifest.name, "ai对话记录一键导出");
    assert.equal(manifest.action.default_title, "ai对话记录一键导出");
    assert.match(popupHtml, /<title>ai对话记录一键导出<\/title>/);
    assert.match(popupHtml, /<h1>ai对话记录一键导出<\/h1>/);
  });

  it("does not let page mutation refresh immediately remove an open format menu", () => {
    const installBody = contentSource.match(/function installPageActions\(\) \{([\s\S]*?)\n\}/)?.[1] || "";

    assert.doesNotMatch(installBody, /closeMenus\(\)/);
    assert.match(contentSource, /document\.addEventListener\("click", handleDocumentClick/);
    assert.match(contentSource, /if \(event\.target\.closest\("\.ai-export-menu, \.ai-export-panel, \.ai-export-message, \.ai-export-conversation, \.ai-export-select-wrap"\)\) return;/);
  });

  it("has an MD-Export style selection panel inside the content script", () => {
    assert.match(contentSource, /function openExportPanel\(/);
    assert.match(contentSource, /refreshMessageSelection\(\);/);
    assert.match(contentSource, /function refreshMessageSelection\(/);
    assert.match(contentSource, /className = "ai-export-panel"/);
    assert.match(contentSource, /className = "ai-export-checkbox"/);
    assert.match(contentSource, /function getSelectedMessageIndexes\(/);
    assert.match(contentSource, /function exportSelectedMessages\(/);
    assert.match(contentSource, /function docxMessageXml\(/);
    assert.match(contentSource, /function docxSplitReadableParagraphs\(/);
    assert.match(contentSource, /ChatAssistant/);
    assert.match(contentSource, /MessageBody/);
    assert.match(contentSource, /w:line="360"/);
    assert.match(contentSource, /function renderPdfHtml\(/);
    assert.match(contentSource, /function renderPdfMessageHtml\(/);
    assert.match(contentSource, /ai-export-pdf-document/);
    assert.match(contentSource, /pdf-message/);
    assert.doesNotMatch(contentSource, /chat-message\.assistant\{background:#eff6ff/);
    assert.doesNotMatch(contentSource, /chat-message\.user\{background:#f8fafc/);
    assert.match(contentSource, /@page \{ size: A4; margin: 14mm; \}/);
    assert.match(contentSource, /font-family:system-ui,-apple-system/);
    assert.match(contentSource, /选择 AI 回复/);
  });

  it("keeps manifest URL coverage aligned with the platform catalog", () => {
    const manifestCoverage = new Set(manifest.host_permissions);

    for (const platform of getPlatformCatalog()) {
      for (const matchPattern of platform.matchPatterns) {
        assert.equal(manifestCoverage.has(matchPattern), true, `${platform.name} missing ${matchPattern}`);
      }
    }
  });
});
