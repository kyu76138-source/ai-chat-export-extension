import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createExportFile, supportedExportFormats } from "../src/export/downloads.js";

const documentFixture = {
  schemaVersion: "ai-dialog-export.v1",
  title: "AI Notes 重要聊天记录总结",
  platform: "ChatGPT",
  sourceUrl: "https://chatgpt.com/c/123",
  extractionMethod: "dom",
  platformSupportLevel: "L2",
  exportedAt: "2026-06-02T00:00:00.000Z",
  messages: [
    {
      id: "m1",
      platform: "ChatGPT",
      role: "assistant",
      sourceIndex: 0,
      selected: true,
      blocks: [
        { type: "paragraph", text: "我会按有价值的标准筛选聊天记录，而不是简单罗列所有历史对话。" },
        {
          type: "table",
          rows: [
            ["Metric", "Value"],
            ["Quality", "High"]
          ]
        }
      ]
    },
    {
      id: "m2",
      platform: "ChatGPT",
      role: "user",
      sourceIndex: 1,
      selected: true,
      blocks: [
        {
          type: "paragraph",
          text: "这个分析基于我能看到和记住的对话痕迹，不是人格诊断，而是从你的反复表达、选题、追问方式、项目方向里做行为画像。一、总体判断：你是产品型 AI 创作者，不是单纯的技术人。你真正关心的是把真实需求做成产品，再用内容和流量把它卖出去。"
        }
      ]
    }
  ]
};

describe("download export files", () => {
  it("supports the same broad format menu as the reference plugin", () => {
    assert.deepEqual(supportedExportFormats, ["word", "pdf", "pdf-print", "markdown", "html", "txt", "json", "excel", "ppt", "long-image"]);
  });

  it("creates downloadable files for every supported format", () => {
    for (const format of supportedExportFormats) {
      const file = createExportFile(documentFixture, format);

      assert.equal(typeof file.filename, "string");
      assert.equal(typeof file.mimeType, "string");
      assert.ok(file.content instanceof Blob || typeof file.content === "string");
    }
  });

  it("exports Word as a DOCX package instead of a disguised HTML file", async () => {
    const file = createExportFile(documentFixture, "word");
    const bytes = new Uint8Array(await file.content.arrayBuffer());
    const archiveText = new TextDecoder().decode(bytes);

    assert.equal(file.filename.endsWith(".docx"), true);
    assert.equal(file.mimeType, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    assert.equal(String.fromCharCode(...bytes.slice(0, 4)), "PK\u0003\u0004");
    assert.match(archiveText, /word\/document\.xml/);
    assert.match(archiveText, /我会按有价值的标准筛选聊天记录/);
  });

  it("lays out DOCX as separated chat blocks with readable paragraph spacing", async () => {
    const file = createExportFile(documentFixture, "word");
    const bytes = new Uint8Array(await file.content.arrayBuffer());
    const archiveText = new TextDecoder().decode(bytes);

    assert.match(archiveText, /w:styleId="ChatUser"/);
    assert.match(archiveText, /w:styleId="ChatAssistant"/);
    assert.match(archiveText, /w:styleId="MessageBody"/);
    assert.match(archiveText, /<w:spacing w:before="120" w:after="180" w:line="360" w:lineRule="auto"\/>/);
    assert.match(archiveText, /<w:shd w:fill="F8FAFC"\/>/);
    assert.match(archiveText, /<w:shd w:fill="EFF6FF"\/>/);
    assert.match(archiveText, /这个分析基于我能看到和记住的对话痕迹/);
    assert.match(archiveText, /不是人格诊断/);
    assert.match(archiveText, /一、总体判断/);
  });

  it("exports JSON with the canonical conversation model intact", async () => {
    const file = createExportFile(documentFixture, "json");
    const content = typeof file.content === "string" ? file.content : await file.content.text();
    const parsed = JSON.parse(content);

    assert.equal(parsed.messages[0].blocks[1].type, "table");
    assert.equal(parsed.schemaVersion, "ai-dialog-export.v1");
    assert.equal(parsed.sourceUrl, "https://chatgpt.com/c/123");
    assert.equal(parsed.extractionMethod, "dom");
  });

  it("renders PDF HTML with explicit Chinese font stack and readable page width", () => {
    const file = createExportFile(documentFixture, "pdf");

    assert.equal(file.filename.endsWith(".html"), true);
    assert.match(file.content, /lang="zh-CN"/);
    assert.match(file.content, /PingFang SC/);
    assert.match(file.content, /Microsoft YaHei/);
    assert.match(file.content, /font-family:\s*system-ui,\s*-apple-system/);
    assert.doesNotMatch(file.content, /text-rendering:\s*optimizeLegibility/);
    assert.match(file.content, /class="ai-export-pdf-document"/);
    assert.match(file.content, /class="pdf-message assistant"/);
    assert.match(file.content, /class="pdf-message user"/);
    assert.doesNotMatch(file.content, /class="chat-message/);
    assert.doesNotMatch(file.content, /background:\s*#eff6ff/);
    assert.doesNotMatch(file.content, /background:\s*#f8fafc/);
    assert.match(file.content, /@page \{ size: A4; margin: 14mm; \}/);
    assert.match(file.content, /max-width:\s*760px/);
    assert.match(file.content, /line-height:\s*1\.75/);
    assert.match(file.content, /我会按有价值的标准筛选聊天记录/);
    assert.match(file.content, /这个分析基于我能看到和记住的对话痕迹/);
    assert.match(file.content, /不是人格诊断/);
    assert.match(file.content, /一、总体判断/);
    assert.match(file.content, /window\.print\(\)/);
  });

  it("renders high-fidelity PDF HTML with print spacing instead of crowded full-width text", () => {
    const file = createExportFile(documentFixture, "pdf-print");

    assert.match(file.content, /class="ai-export-pdf-document high-fidelity"/);
    assert.match(file.content, /class="pdf-message assistant"/);
    assert.doesNotMatch(file.content, /class="chat-message/);
    assert.match(file.content, /@page \{ size: A4; margin: 14mm; \}/);
    assert.match(file.content, /print-color-adjust: exact/);
    assert.match(file.content, /max-width:\s*760px/);
    assert.match(file.content, /font-size:\s*15px/);
    assert.match(file.content, /overflow-wrap:\s*break-word/);
    assert.match(file.content, /word-break:\s*normal/);
    assert.match(file.content, /white-space:\s*normal/);
    assert.match(file.content, /text-align:\s*left/);
    assert.doesNotMatch(file.content, /word-break:\s*break-word/);
    assert.match(file.content, /break-inside:\s*auto/);
  });
});
