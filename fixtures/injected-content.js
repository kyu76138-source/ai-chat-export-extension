const supportedFormats = {
  word: "Word",
  pdf: "PDF",
  "pdf-print": "高保真PDF",
  markdown: "Markdown",
  html: "HTML",
  txt: "TXT",
  json: "JSON",
  excel: "Excel",
  ppt: "PPT",
  "long-image": "长图"
};

const platformMatchers = [
  ["ChatGPT", /(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/],
  ["Gemini", /(^|\.)gemini\.google\.com$/],
  ["Doubao", /(^|\.)doubao\.com$/],
  ["Yuanbao", /(^|\.)yuanbao\.tencent\.com$/],
  ["Wenxin Yiyan", /(^|\.)yiyan\.baidu\.com$/],
  ["Grok", /(^|\.)grok\.com$|(^|\.)x\.com$/]
];

const selectorsByPlatform = {
  ChatGPT: [
    "article[data-testid^='conversation-turn'] [data-message-author-role]",
    "article[data-testid^='conversation-turn']",
    "[data-message-author-role]"
  ],
  Gemini: ["message-content", "[data-test-id*='conversation']", "[data-response-index]", "main article"],
  Doubao: ["[data-testid*='message']", "[class*='message']", "main article"],
  Yuanbao: ["[data-testid*='message']", "[class*='message']", "main article"],
  "Wenxin Yiyan": ["[data-testid*='message']", "[class*='message']", "main article"],
  Grok: ["[data-testid*='message']", "[class*='message']", "main article"]
};

window.__aiInstallPageActions = installPageActions; installPageActions();
observePageChanges();
window.__aiHandleRuntimeMessage = handleRuntimeMessage; chrome.runtime.onMessage.addListener(handleRuntimeMessage);
window.addEventListener("ai-export:export", handlePageExport);
document.addEventListener("click", handleDocumentClick);

function handleRuntimeMessage(message, _sender, sendResponse) {
  if (message?.type === "GET_PAGE_STATUS") {
    sendResponse({ ok: detectPlatformByUrl("https://chatgpt.com/c/fixture") !== "Unsupported" });
    return false;
  }
  if (message?.type !== "EXPORT_CURRENT_CONVERSATION" && message?.type !== "extract-conversation") {
    return false;
  }

  if (message.type === "extract-conversation") {
    try {
      const platform = detectPlatformByUrl("https://chatgpt.com/c/fixture");
      sendResponse({
        ok: true,
        title: document.title || `${platform} Conversation`,
        platform,
        messages: extractConversationFromDocument(document, "https://chatgpt.com/c/fixture")
      });
    } catch (error) {
      sendResponse({ ok: false, error: toErrorMessage(error) });
    }
    return true;
  }

  exportConversation(message.format || "word")
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: toErrorMessage(error) }));
  return true;
}

function handlePageExport(event) {
  const detail = event.detail || {};
  const run = detail.scope === "message" ? exportSingleMessage(Number(detail.messageIndex), detail.format) : exportConversation(detail.format);
  run.catch((error) => window.alert(toErrorMessage(error)));
}

function installPageActions() {
  const platform = detectPlatformByUrl("https://chatgpt.com/c/fixture");
  if (platform === "Unsupported") return;

  const messageElements = getMessageElements();
  let lastActionBar = null;
  messageElements.forEach((element, index) => {
    if (detectRole(element, index) !== "assistant") return;
    const actionBar = ensureActionBar(element);
    lastActionBar = actionBar;
    if (actionBar.querySelector(".ai-export-message")) return;
    const button = createActionButton("⇩", "导出单次对话", "ai-export-message");
    button.dataset.messageIndex = String(index);
    button.addEventListener("click", () => openFormatMenu(button, "message"));
    actionBar.appendChild(button);
  });

  if (lastActionBar && !lastActionBar.querySelector(".ai-export-conversation")) {
    const button = createActionButton("▣", "批量导出对话", "ai-export-conversation");
    button.addEventListener("click", () => openFormatMenu(button, "conversation"));
    lastActionBar.appendChild(button);
    document.getElementById("ai-export-floating")?.remove();
    return;
  }

  if (!lastActionBar && !document.getElementById("ai-export-floating")) {
    const button = createActionButton("▣", "批量导出对话", "ai-export-conversation");
    button.id = "ai-export-floating";
    button.addEventListener("click", () => openFormatMenu(button, "conversation"));
    document.body.appendChild(button);
  }
}

function ensureActionBar(element) {
  const parent = element.parentElement || element;
  const existing = parent.querySelector(".ai-export-action-bar");
  if (existing) return existing;
  const actionBar = document.createElement("div");
  actionBar.className = "ai-export-action-bar";
  parent.appendChild(actionBar);
  return actionBar;
}

function createActionButton(icon, label, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.setAttribute("aria-label", label);

  const iconElement = document.createElement("span");
  iconElement.className = "ai-export-button-icon";
  iconElement.setAttribute("aria-hidden", "true");
  iconElement.textContent = icon;

  button.append(iconElement, document.createTextNode(label));
  return button;
}

function openFormatMenu(anchor, scope) {
  closeMenus();
  const menu = document.createElement("div");
  menu.className = "ai-export-menu";
  for (const [format, label] of Object.entries(supportedFormats)) {
    const item = document.createElement("button");
    item.type = "button";
    item.textContent = label;
    item.addEventListener("click", () => {
      window.dispatchEvent(
        new CustomEvent("ai-export:export", {
          detail: { format, scope, messageIndex: anchor.dataset.messageIndex }
        })
      );
      menu.remove();
    });
    menu.appendChild(item);
  }
  anchor.after(menu);
}

function handleDocumentClick(event) {
  if (event.target.closest(".ai-export-menu, .ai-export-message, .ai-export-conversation")) return;
  closeMenus();
}

function closeMenus() {
  document.querySelectorAll(".ai-export-menu").forEach((menu) => menu.remove());
}

function observePageChanges() {
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(() => {
      scheduled = false;
      installPageActions();
    }, 250);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

async function exportConversation(format) {
  const platform = detectPlatformByUrl("https://chatgpt.com/c/fixture");
  const messages = extractConversationFromDocument(document, "https://chatgpt.com/c/fixture");
  if (messages.length === 0) throw new Error("未识别到当前对话。");
  await downloadDocument(createDocumentModel(platform, messages), format);
}

async function exportSingleMessage(messageIndex, format) {
  const platform = detectPlatformByUrl("https://chatgpt.com/c/fixture");
  const messages = extractConversationFromDocument(document, "https://chatgpt.com/c/fixture");
  const message = messages[messageIndex];
  if (!message) throw new Error("未识别到这条回答。");
  await downloadDocument(createDocumentModel(platform, [message]), format);
}

async function downloadDocument(documentModel, format) {
  const file = createExportFile(documentModel, format);
  const dataUrl = await fileToDataUrl(file);
  const response = await chrome.runtime.sendMessage({
    type: "DOWNLOAD_FILE",
    filename: file.filename,
    dataUrl
  });
  if (!response?.ok) {
    throw new Error(response?.error || "浏览器下载失败，请检查下载权限。");
  }
}

function createDocumentModel(platform, messages) {
  return {
    title: document.title || `${platform} Conversation`,
    platform,
    exportedAt: new Date().toISOString(),
    messages: messages.map((message) => ({ ...message, selected: true })).sort((a, b) => a.sourceIndex - b.sourceIndex)
  };
}

function detectPlatformByUrl(url) {
  const hostname = new URL(url).hostname;
  const match = platformMatchers.find(([, pattern]) => pattern.test(hostname));
  return match ? match[0] : "Unsupported";
}

function extractConversationFromDocument(documentRef, url) {
  const platform = detectPlatformByUrl(url);
  if (platform === "Unsupported") {
    throw new Error(`unsupported_platform: ${url}`);
  }
  const elements = getMessageElements(documentRef, platform);
  if (elements.length === 0) {
    throw new Error(`conversation_not_found: ${platform}`);
  }

  return elements.map((element, index) => ({
    id: `${platform.toLowerCase().replace(/\W+/g, "-")}-${index + 1}`,
    platform,
    role: detectRole(element, index),
    sourceIndex: index,
    selected: true,
    preview: cleanText(element.textContent).slice(0, 180),
    blocks: extractBlocksFromElement(element)
  }));
}

function getMessageElements(documentRef = document, platform = detectPlatformByUrl("https://chatgpt.com/c/fixture")) {
  for (const selector of selectorsByPlatform[platform] || []) {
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
  if (["user", "assistant", "system", "tool"].includes(explicitRole)) {
    return explicitRole;
  }
  const roleText = `${element.getAttribute("aria-label") || ""} ${element.className || ""}`.toLowerCase();
  if (roleText.includes("user") || roleText.includes("human")) return "user";
  if (roleText.includes("assistant") || roleText.includes("bot") || roleText.includes("ai")) return "assistant";
  return index % 2 === 0 ? "user" : "assistant";
}

function extractBlocksFromElement(element) {
  const blocks = [];
  for (const child of [...element.children]) {
    if (/^H[1-6]$/.test(child.tagName)) {
      blocks.push({ type: "heading", level: Number(child.tagName.slice(1)), text: cleanText(child.textContent) });
    } else if (child.tagName === "P") {
      blocks.push({ type: "paragraph", text: cleanText(child.textContent) });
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

function createExportFile(documentModel, format) {
  if (format === "markdown") return textFile(documentModel, "md", "text/markdown;charset=utf-8", renderMarkdown(documentModel));
  if (format === "word") return textFile(documentModel, "doc", "application/msword;charset=utf-8", renderWordHtml(documentModel));
  if (format === "pdf") return textFile(documentModel, "html", "text/html;charset=utf-8", renderPrintableHtml(documentModel));
  if (format === "pdf-print") return textFile(documentModel, "html", "text/html;charset=utf-8", renderHighFidelityPrintHtml(documentModel));
  if (format === "html") return textFile(documentModel, "html", "text/html;charset=utf-8", renderWordHtml(documentModel));
  if (format === "txt") return textFile(documentModel, "txt", "text/plain;charset=utf-8", renderPlainText(documentModel));
  if (format === "json") return textFile(documentModel, "json", "application/json;charset=utf-8", JSON.stringify(documentModel, null, 2));
  if (format === "excel") return textFile(documentModel, "xls", "application/vnd.ms-excel;charset=utf-8", renderExcelHtml(documentModel));
  if (format === "ppt") return textFile(documentModel, "ppt", "application/vnd.ms-powerpoint;charset=utf-8", renderPowerPointHtml(documentModel));
  if (format === "long-image") return textFile(documentModel, "svg", "image/svg+xml;charset=utf-8", createLongImageSvg(documentModel));
  throw new Error(`Unsupported format: ${format}`);
}

function textFile(documentModel, extension, mimeType, content) {
  return { filename: safeFilename(documentModel.title, extension), mimeType, content };
}

async function fileToDataUrl(file) {
  const blob = file.content instanceof Blob ? file.content : new Blob([file.content], { type: file.mimeType });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(blob);
  });
}

function renderMarkdown(documentModel) {
  const lines = [`# ${documentModel.title}`, "", `Source: ${documentModel.platform}`, `Exported: ${documentModel.exportedAt}`, ""];
  for (const message of documentModel.messages) {
    lines.push(`## ${roleLabel(message.role)}`, "");
    for (const block of message.blocks) {
      lines.push(...renderMarkdownBlock(block), "");
    }
  }
  return `${lines.join("\n").trim()}\n`;
}

function renderMarkdownBlock(block) {
  if (block.type === "heading") return [`${"#".repeat(Math.min(Math.max(block.level || 2, 1), 6))} ${block.text}`];
  if (block.type === "code") return [`\`\`\`${block.language || ""}`, block.code || "", "```"];
  if (block.type === "table") return renderMarkdownTable(block.rows || []);
  if (block.type === "formula") return ["$$", block.value || "", "$$"];
  if (block.type === "quote") return String(block.text || "").split("\n").map((line) => `> ${line}`);
  if (block.type === "list") return (block.items || []).map((item) => `- ${item}`);
  return [block.text || ""];
}

function renderMarkdownTable(rows) {
  if (!rows.length) return [];
  const width = Math.max(...rows.map((row) => row.length));
  const normalized = rows.map((row) => Array.from({ length: width }, (_, index) => escapeMarkdownCell(row[index] || "")));
  return [formatTableRow(normalized[0]), formatTableRow(normalized[0].map(() => "---")), ...normalized.slice(1).map(formatTableRow)];
}

function formatTableRow(row) {
  return `| ${row.join(" | ")} |`;
}

function renderWordHtml(documentModel) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeHtml(documentModel.title)}</title>${documentStyles()}</head><body><div class="ai-export-document"><h1>${escapeHtml(documentModel.title)}</h1><p class="meta"><strong>Source:</strong> ${escapeHtml(documentModel.platform)}<br><strong>Exported:</strong> ${escapeHtml(documentModel.exportedAt)}</p>${documentModel.messages.map(renderMessageHtml).join("")}</div></body></html>`;
}

function renderMessageHtml(message) {
  return `<section><h2>${escapeHtml(roleLabel(message.role))}</h2>${message.blocks.map(renderBlockHtml).join("")}</section>`;
}

function renderBlockHtml(block) {
  if (block.type === "heading") return `<h${block.level || 3}>${escapeHtml(block.text || "")}</h${block.level || 3}>`;
  if (block.type === "code") return `<pre><code>${escapeHtml(block.code || "")}</code></pre>`;
  if (block.type === "table") return `<table>${(block.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table>`;
  if (block.type === "formula") return `<p><code>${escapeHtml(block.value || "")}</code></p>`;
  if (block.type === "quote") return `<blockquote>${escapeHtml(block.text || "")}</blockquote>`;
  if (block.type === "list") return `<ul>${(block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  return `<p>${escapeHtml(block.text || "")}</p>`;
}

function renderPrintableHtml(documentModel) {
  return renderWordHtml(documentModel).replace("</body>", `<script>window.addEventListener("load",()=>setTimeout(()=>window.print(),250));</script></body>`);
}

function renderHighFidelityPrintHtml(documentModel) {
  return renderWordHtml(documentModel).replace("</head>", `<style>@page { size: A4; margin: 16mm; } body { font-size: 15px; } .ai-export-document { max-width: 760px; padding: 28px 32px; } p, li, td, blockquote { overflow-wrap: anywhere; word-break: break-word; } @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } .ai-export-document { max-width: 760px; padding: 0; } pre, table, section { break-inside: avoid; } }</style></head>`);
}

function renderPlainText(documentModel) {
  return [documentModel.title, `Source: ${documentModel.platform}`, "", ...documentModel.messages.map((message) => `[${message.role}]\n${flattenMessageText(message)}`)].join("\n\n");
}

function renderExcelHtml(documentModel) {
  const rows = [["Platform", "Role", "Order", "Text"], ...documentModel.messages.map((message) => [documentModel.platform, message.role, String(message.sourceIndex + 1), flattenMessageText(message)])];
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><table>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table></body></html>`;
}

function renderPowerPointHtml(documentModel) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(documentModel.title)}</title></head><body>${documentModel.messages.map((message) => `<section style="page-break-after:always;padding:40px;font-family:Arial,sans-serif"><h1>${escapeHtml(roleLabel(message.role))}</h1><pre style="white-space:pre-wrap;font-size:20px">${escapeHtml(flattenMessageText(message))}</pre></section>`).join("")}</body></html>`;
}

function createLongImageSvg(documentModel) {
  const rows = documentModel.messages.flatMap((message) => [{ kind: "role", text: roleLabel(message.role) }, ...flattenMessageText(message).split(/\r?\n/).map((text) => ({ kind: "text", text }))]);
  const height = Math.max(360, 110 + rows.length * 34);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}"><style>.title{font:700 28px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:#111827}.meta{font:14px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:#6b7280}.role{font:700 18px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:#1f2937}.text{font:16px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:#111827}</style><rect width="100%" height="100%" fill="#fff"/><text x="48" y="48" class="title">${escapeHtml(documentModel.title)}</text><text x="48" y="76" class="meta">${escapeHtml(documentModel.platform)} · ${escapeHtml(documentModel.exportedAt)}</text>${rows.map((row, index) => `<text x="48" y="${110 + index * 34}" class="${row.kind}">${escapeHtml(row.text.slice(0, 110))}</text>`).join("")}</svg>`;
}

function flattenMessageText(message) {
  return message.blocks
    .map((block) => {
      if (block.type === "table") return (block.rows || []).map((row) => row.join(" | ")).join("\n");
      if (block.type === "list") return (block.items || []).map((item) => `- ${item}`).join("\n");
      return block.text || block.code || block.value || "";
    })
    .filter(Boolean)
    .join("\n");
}

function documentStyles() {
  return `<style>html{background:#f8fafc}body{margin:0;font-family:"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC","Arial Unicode MS",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:16px;line-height:1.75;color:#111827;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased}.ai-export-document{max-width:860px;margin:0 auto;padding:40px 44px;background:#fff}.meta{color:#4b5563;margin-bottom:28px}h1{font-size:28px;line-height:1.3;margin:0 0 18px}h2{font-size:18px;margin-top:28px;border-bottom:1px solid #e5e7eb;padding-bottom:6px}p{margin:12px 0;overflow-wrap:anywhere}pre{font-family:Menlo,Consolas,monospace;background:#f3f4f6;padding:12px;white-space:pre-wrap}table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #d1d5db;padding:6px 8px}blockquote{border-left:3px solid #9ca3af;padding-left:12px;color:#4b5563}@media print{html{background:#fff}.ai-export-document{max-width:860px;padding:0}pre,table,section{break-inside:avoid}}</style>`;
}

function safeFilename(title, extension) {
  const base = String(title || "ai-conversation-export").replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  return `${base || "ai-conversation-export"}.${extension}`;
}

function escapeMarkdownCell(value) {
  return String(value).replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function roleLabel(role) {
  if (role === "user") return "User";
  if (role === "assistant") return "Assistant";
  if (role === "system") return "System";
  if (role === "tool") return "Tool";
  return "Unknown";
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function toErrorMessage(error) {
  return error instanceof Error ? error.message : "导出失败。";
}
