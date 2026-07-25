import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createExportDocument, detectPlatformByUrl, extractConversationFromHtml } from "../src/platforms/adapters.js";

describe("platform adapters", () => {
  it("detects the requested AI platforms from URLs", () => {
    assert.equal(detectPlatformByUrl("https://chatgpt.com/c/123"), "ChatGPT");
    assert.equal(detectPlatformByUrl("https://gemini.google.com/app/123"), "Gemini");
    assert.equal(detectPlatformByUrl("https://www.doubao.com/chat/123"), "Doubao");
    assert.equal(detectPlatformByUrl("https://yuanbao.tencent.com/chat/123"), "Yuanbao");
    assert.equal(detectPlatformByUrl("https://yiyan.baidu.com/chat/123"), "Wenxin Yiyan");
    assert.equal(detectPlatformByUrl("https://grok.com/chat/123"), "Grok");
    assert.equal(detectPlatformByUrl("https://claude.ai/chat/123"), "Claude");
    assert.equal(detectPlatformByUrl("https://chat.deepseek.com/a/chat/s/123"), "DeepSeek");
    assert.equal(detectPlatformByUrl("https://www.kimi.com/chat/123"), "Kimi");
    assert.equal(detectPlatformByUrl("https://chat.qwen.ai/c/123"), "Qwen");
  });

  it("extracts ordered ChatGPT messages from semantic and fallback selectors", () => {
    const html = `
      <main>
        <article data-testid="conversation-turn-1">
          <div data-message-author-role="user">Question</div>
        </article>
        <article data-testid="conversation-turn-2">
          <div data-message-author-role="assistant">
            <h2>Answer</h2>
            <pre><code class="language-js">console.log("ok")</code></pre>
            <table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>
          </div>
        </article>
      </main>
    `;

    const messages = extractConversationFromHtml(html, "https://chatgpt.com/c/123");

    assert.equal(messages.length, 2);
    assert.equal(messages[0]?.role, "user");
    assert.equal(messages[1]?.role, "assistant");
    assert.equal(messages[1]?.blocks.some((block) => block.type === "code"), true);
    assert.equal(messages[1]?.blocks.some((block) => block.type === "table"), true);
  });

  it("creates canonical export documents with source metadata", () => {
    const messages = [
      {
        id: "chatgpt-1",
        platform: "ChatGPT",
        role: "assistant",
        sourceIndex: 0,
        selected: true,
        blocks: [{ type: "paragraph", text: "Answer" }]
      }
    ];

    const documentModel = createExportDocument({
      title: "Current Chat",
      platform: "ChatGPT",
      sourceUrl: "https://chatgpt.com/c/123",
      exportedAt: "2026-06-06T15:00:00.000Z",
      messages
    });

    assert.equal(documentModel.schemaVersion, "ai-dialog-export.v1");
    assert.equal(documentModel.sourceUrl, "https://chatgpt.com/c/123");
    assert.equal(documentModel.extractionMethod, "dom");
    assert.equal(documentModel.platformSupportLevel, "L2");
    assert.equal(documentModel.messages[0].selected, true);
  });
});
