import { describe, expect, it } from "vitest";
import { detectPlatformByUrl, extractConversationFromDocument } from "../src/platforms/adapters";

describe("platform adapters", () => {
  it("detects the requested AI platforms from URLs", () => {
    expect(detectPlatformByUrl("https://chatgpt.com/c/123")).toBe("ChatGPT");
    expect(detectPlatformByUrl("https://gemini.google.com/app/123")).toBe("Gemini");
    expect(detectPlatformByUrl("https://www.doubao.com/chat/123")).toBe("Doubao");
    expect(detectPlatformByUrl("https://yuanbao.tencent.com/chat/123")).toBe("Yuanbao");
    expect(detectPlatformByUrl("https://yiyan.baidu.com/chat/123")).toBe("Wenxin Yiyan");
    expect(detectPlatformByUrl("https://grok.com/chat/123")).toBe("Grok");
  });

  it("extracts ordered ChatGPT messages from semantic and fallback selectors", () => {
    const document = new DOMParser().parseFromString(
      `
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
      `,
      "text/html"
    );

    const messages = extractConversationFromDocument(document, "https://chatgpt.com/c/123");

    expect(messages).toHaveLength(2);
    expect(messages[0]?.role).toBe("user");
    expect(messages[1]?.role).toBe("assistant");
    expect(messages[1]?.blocks.some((block) => block.type === "code")).toBe(true);
    expect(messages[1]?.blocks.some((block) => block.type === "table")).toBe(true);
  });
});
