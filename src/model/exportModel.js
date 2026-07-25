export const supportedPlatforms = [
  "ChatGPT",
  "Gemini",
  "Doubao",
  "Yuanbao",
  "Wenxin Yiyan",
  "Grok"
];

export function createExportDocument({ title, platform, messages, exportedAt = new Date().toISOString() }) {
  if (!title || typeof title !== "string") {
    throw new Error(`title must be a non-empty string, got ${String(title)}`);
  }
  if (!supportedPlatforms.includes(platform)) {
    throw new Error(`platform must be supported, got ${String(platform)}`);
  }
  if (!Array.isArray(messages)) {
    throw new Error("messages must be an array");
  }

  return {
    title,
    platform,
    exportedAt,
    messages: messages.filter((message) => message.selected !== false).sort((a, b) => a.sourceIndex - b.sourceIndex)
  };
}

