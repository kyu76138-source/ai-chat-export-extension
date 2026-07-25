const platformCatalog = [
  {
    name: "ChatGPT",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/],
    matchPatterns: ["https://chatgpt.com/*", "https://chat.openai.com/*"],
    selectors: [
      "article[data-testid^='conversation-turn'] [data-message-author-role]",
      "article[data-testid^='conversation-turn']",
      "[data-message-author-role]"
    ]
  },
  {
    name: "Gemini",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)gemini\.google\.com$/],
    matchPatterns: ["https://gemini.google.com/*"],
    selectors: ["message-content", "[data-test-id*='conversation']", "[data-response-index]", "main article"]
  },
  {
    name: "Doubao",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)doubao\.com$/],
    matchPatterns: ["https://www.doubao.com/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Yuanbao",
    supportLevel: "L1",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)yuanbao\.tencent\.com$/],
    matchPatterns: ["https://yuanbao.tencent.com/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Wenxin Yiyan",
    supportLevel: "L3",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)yiyan\.baidu\.com$/],
    matchPatterns: ["https://yiyan.baidu.com/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Grok",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)grok\.com$|(^|\.)x\.com$/],
    matchPatterns: ["https://grok.com/*", "https://x.com/*"],
    selectors: ["div.message-bubble", "[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Claude",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)claude\.ai$/],
    matchPatterns: ["https://claude.ai/*"],
    selectors: ["div[data-testid='user-message']", "div.font-claude-response", "[data-testid*='message']", "main article"]
  },
  {
    name: "DeepSeek",
    supportLevel: "L3",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)deepseek\.com$/],
    matchPatterns: ["https://chat.deepseek.com/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Kimi",
    supportLevel: "L2",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)kimi\.com$|(^|\.)kimi\.moonshot\.cn$/],
    matchPatterns: ["https://www.kimi.com/*", "https://kimi.moonshot.cn/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  },
  {
    name: "Qwen",
    supportLevel: "L3",
    extractionMethod: "dom",
    hostPatterns: [/(^|\.)qwen\.ai$|(^|\.)tongyi\.aliyun\.com$/],
    matchPatterns: ["https://chat.qwen.ai/*", "https://tongyi.aliyun.com/*"],
    selectors: ["[data-testid*='message']", "[class*='message']", "main article"]
  }
];

export const selectorsByPlatform = Object.fromEntries(platformCatalog.map((platform) => [platform.name, platform.selectors]));

export function getPlatformCatalog() {
  return platformCatalog.map((platform) => ({
    name: platform.name,
    supportLevel: platform.supportLevel,
    extractionMethod: platform.extractionMethod,
    matchPatterns: [...platform.matchPatterns],
    selectors: [...platform.selectors]
  }));
}

export function getPlatformDefinition(platformName) {
  return platformCatalog.find((platform) => platform.name === platformName) || null;
}

export function detectPlatformByUrl(url) {
  const hostname = new URL(url).hostname;
  const match = platformCatalog.find((platform) => platform.hostPatterns.some((pattern) => pattern.test(hostname)));
  return match ? match.name : "Unsupported";
}
