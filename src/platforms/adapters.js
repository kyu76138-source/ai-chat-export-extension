import { detectPlatformByUrl, getPlatformDefinition, selectorsByPlatform } from "./catalog.js";

export { detectPlatformByUrl };

export function extractConversationFromDocument(documentRef, url) {
  const platform = detectPlatformByUrl(url);
  if (platform === "Unsupported") {
    throw new Error(`unsupported_platform: ${url}`);
  }
  const elements = findMessageElements(documentRef, platform);
  if (elements.length === 0) {
    throw new Error(`conversation_not_found: ${platform}`);
  }

  return elements.map((element, index) => {
    const role = detectRole(element, index);
    return {
      id: `${platform.toLowerCase().replace(/\W+/g, "-")}-${index + 1}`,
      platform,
      role,
      sourceIndex: index,
      selected: true,
      blocks: extractBlocksFromElement(element)
    };
  });
}

export function createExportDocument({ title, platform, sourceUrl, exportedAt = new Date().toISOString(), messages }) {
  const platformDefinition = getPlatformDefinition(platform);
  return {
    schemaVersion: "ai-dialog-export.v1",
    title,
    platform,
    sourceUrl,
    exportedAt,
    extractionMethod: platformDefinition?.extractionMethod || "dom",
    platformSupportLevel: platformDefinition?.supportLevel || "unknown",
    messages: messages.map((message) => ({ ...message, selected: message.selected !== false })).sort((a, b) => a.sourceIndex - b.sourceIndex)
  };
}

export function extractConversationFromHtml(html, url) {
  const platform = detectPlatformByUrl(url);
  if (platform === "Unsupported") {
    throw new Error(`unsupported_platform: ${url}`);
  }
  const articleMatches = [...String(html).matchAll(/<article\b[^>]*data-testid=["']conversation-turn-\d+["'][^>]*>([\s\S]*?)<\/article>/gi)];
  if (articleMatches.length === 0) {
    throw new Error(`conversation_not_found: ${platform}`);
  }

  return articleMatches.map((match, index) => {
    const fragment = match[1] || "";
    const role = /data-message-author-role=["']user["']/i.test(fragment)
      ? "user"
      : /data-message-author-role=["']assistant["']/i.test(fragment)
        ? "assistant"
        : index % 2 === 0
          ? "user"
          : "assistant";
    return {
      id: `${platform.toLowerCase().replace(/\W+/g, "-")}-${index + 1}`,
      platform,
      role,
      sourceIndex: index,
      selected: true,
      blocks: extractBlocksFromHtml(fragment)
    };
  });
}

function findMessageElements(documentRef, platform) {
  const selectors = selectorsByPlatform[platform] || [];
  for (const selector of selectors) {
    const elements = [...documentRef.querySelectorAll(selector)].filter((element) => cleanText(element.textContent).length > 0);
    if (elements.length > 0) return dedupeElements(elements);
  }
  return [];
}

function dedupeElements(elements) {
  return elements.filter((element, index) => !elements.some((other, otherIndex) => otherIndex < index && other.contains(element)));
}

function detectRole(element, index) {
  const explicitRole = element.getAttribute("data-message-author-role") || element.querySelector("[data-message-author-role]")?.getAttribute("data-message-author-role");
  if (explicitRole === "user" || explicitRole === "assistant" || explicitRole === "system" || explicitRole === "tool") {
    return explicitRole;
  }
  const aria = `${element.getAttribute("aria-label") || ""} ${element.className || ""}`.toLowerCase();
  if (aria.includes("user") || aria.includes("human")) return "user";
  if (aria.includes("assistant") || aria.includes("bot") || aria.includes("ai")) return "assistant";
  return index % 2 === 0 ? "user" : "assistant";
}

function extractBlocksFromElement(element) {
  const blocks = [];
  for (const child of [...element.children]) {
    if (/^H[1-6]$/.test(child.tagName)) {
      blocks.push({ type: "heading", level: Number(child.tagName.slice(1)), text: cleanText(child.textContent) });
    } else if (child.tagName === "PRE") {
      blocks.push(extractCodeBlock(child));
    } else if (child.tagName === "TABLE") {
      blocks.push(extractTableBlock(child));
    } else if (child.tagName === "BLOCKQUOTE") {
      blocks.push({ type: "quote", text: cleanText(child.textContent) });
    } else if (child.tagName === "UL" || child.tagName === "OL") {
      blocks.push({ type: "list", items: [...child.querySelectorAll("li")].map((li) => cleanText(li.textContent)).filter(Boolean) });
    }
  }

  if (blocks.length === 0) {
    const text = cleanText(element.textContent);
    if (text) blocks.push({ type: "paragraph", text });
  }

  return blocks;
}

function extractCodeBlock(element) {
  const code = element.querySelector("code") || element;
  const languageClass = [...(code.classList || [])].find((className) => className.startsWith("language-"));
  return {
    type: "code",
    language: languageClass ? languageClass.replace("language-", "") : "",
    code: code.textContent || ""
  };
}

function extractTableBlock(element) {
  return {
    type: "table",
    rows: [...element.querySelectorAll("tr")].map((row) => [...row.querySelectorAll("th,td")].map((cell) => cleanText(cell.textContent)))
  };
}

function extractBlocksFromHtml(fragment) {
  const blocks = [];
  const headings = [...fragment.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi)];
  for (const heading of headings) {
    blocks.push({ type: "heading", level: Number(heading[1]), text: stripTags(heading[2]) });
  }
  const codes = [...fragment.matchAll(/<pre[^>]*>\s*<code[^>]*class=["'][^"']*language-([^"'\s]+)[^"']*["'][^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi)];
  for (const code of codes) {
    blocks.push({ type: "code", language: code[1], code: decodeEntities(stripTags(code[2])) });
  }
  const tables = [...fragment.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)];
  for (const table of tables) {
    blocks.push({ type: "table", rows: extractRowsFromTableHtml(table[1]) });
  }
  if (blocks.length === 0) {
    const text = cleanText(stripTags(fragment));
    if (text) blocks.push({ type: "paragraph", text });
  }
  return blocks;
}

function extractRowsFromTableHtml(tableHtml) {
  return [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
    [...row[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((cell) => cleanText(stripTags(cell[1])))
  );
}

function stripTags(value) {
  return decodeEntities(String(value).replace(/<[^>]+>/g, " "));
}

function decodeEntities(value) {
  return String(value)
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}
