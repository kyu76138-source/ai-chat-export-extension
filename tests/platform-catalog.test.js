import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  detectPlatformByUrl,
  getPlatformCatalog,
  getPlatformDefinition,
  selectorsByPlatform
} from "../src/platforms/catalog.js";

describe("platform catalog", () => {
  it("tracks platform support inspired by open-source chat export toolkits", () => {
    const names = getPlatformCatalog().map((platform) => platform.name);

    assert.deepEqual(names, [
      "ChatGPT",
      "Gemini",
      "Doubao",
      "Yuanbao",
      "Wenxin Yiyan",
      "Grok",
      "Claude",
      "DeepSeek",
      "Kimi",
      "Qwen"
    ]);
  });

  it("detects platforms from URLs through the shared registry", () => {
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

  it("exposes extraction strategy and selectors for each supported platform", () => {
    for (const platform of getPlatformCatalog()) {
      assert.equal(platform.extractionMethod, "dom");
      assert.equal(Array.isArray(selectorsByPlatform[platform.name]), true);
      assert.ok(selectorsByPlatform[platform.name].length > 0);
      assert.ok(getPlatformDefinition(platform.name));
    }
  });
});
