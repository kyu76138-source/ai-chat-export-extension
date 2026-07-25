const supportedFormats = {
  word: "DOCX",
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
  ["Grok", /(^|\.)grok\.com$|(^|\.)x\.com$/],
  ["Claude", /(^|\.)claude\.ai$/],
  ["DeepSeek", /(^|\.)deepseek\.com$/],
  ["Kimi", /(^|\.)kimi\.com$|(^|\.)kimi\.moonshot\.cn$/],
  ["Qwen", /(^|\.)qwen\.ai$|(^|\.)tongyi\.aliyun\.com$/]
];

const supportLevelByPlatform = {
  ChatGPT: "L2",
  Gemini: "L2",
  Doubao: "L2",
  Yuanbao: "L1",
  "Wenxin Yiyan": "L3",
  Grok: "L2",
  Claude: "L2",
  DeepSeek: "L3",
  Kimi: "L2",
  Qwen: "L3"
};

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
  Grok: ["div.message-bubble", "[data-testid*='message']", "[class*='message']", "main article"],
  Claude: ["div[data-testid='user-message']", "div.font-claude-response", "[data-testid*='message']", "main article"],
  DeepSeek: ["[data-testid*='message']", "[class*='message']", "main article"],
  Kimi: ["[data-testid*='message']", "[class*='message']", "main article"],
  Qwen: ["[data-testid*='message']", "[class*='message']", "main article"]
};

installPageActions();
observePageChanges();
chrome.runtime.onMessage.addListener(handleRuntimeMessage);
window.addEventListener("ai-export:export", handlePageExport);
document.addEventListener("click", handleDocumentClick);

function handleRuntimeMessage(message, _sender, sendResponse) {
  if (message?.type === "GET_PAGE_STATUS") {
    sendResponse({ ok: detectPlatformByUrl(location.href) !== "Unsupported" });
    return false;
  }
  if (message?.type !== "EXPORT_CURRENT_CONVERSATION" && message?.type !== "extract-conversation") {
    return false;
  }

  if (message.type === "extract-conversation") {
    try {
      const platform = detectPlatformByUrl(location.href);
      sendResponse({
        ok: true,
        title: document.title || `${platform} Conversation`,
        platform,
        messages: extractConversationFromDocument(document, location.href)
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
  const run =
    detail.scope === "message"
      ? exportSingleMessage(Number(detail.messageIndex), detail.format)
      : detail.scope === "selected"
        ? exportSelectedMessages(detail.format)
        : exportConversation(detail.format);
  run.catch((error) => window.alert(toErrorMessage(error)));
}

function installPageActions() {
  const platform = detectPlatformByUrl(location.href);
  if (platform === "Unsupported") return;

  const messageElements = getMessageElements();
  let lastActionBar = null;
  messageElements.forEach((element, index) => {
    ensureMessageSelection(element, index);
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
    button.addEventListener("click", () => openExportPanel());
    lastActionBar.appendChild(button);
    document.getElementById("ai-export-floating")?.remove();
    return;
  }

  if (!lastActionBar && !document.getElementById("ai-export-floating")) {
    const button = createActionButton("▣", "批量导出对话", "ai-export-conversation");
    button.id = "ai-export-floating";
    button.addEventListener("click", () => openExportPanel());
    document.body.appendChild(button);
  }
}

function refreshMessageSelection() {
  getMessageElements().forEach((element, index) => ensureMessageSelection(element, index));
}

function ensureMessageSelection(element, index) {
  const parent = element.parentElement || element;
  const existing = parent.querySelector(".ai-export-select-wrap");
  if (existing) {
    existing.querySelector(".ai-export-checkbox").dataset.messageIndex = String(index);
    return;
  }

  const label = document.createElement("label");
  label.className = "ai-export-select-wrap";
  label.title = "勾选后会被批量导出";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "ai-export-checkbox";
  checkbox.dataset.messageIndex = String(index);
  checkbox.checked = true;
  checkbox.addEventListener("change", updateExportPanelCount);

  label.append(checkbox, document.createTextNode("导出"));
  parent.prepend(label);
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

function openExportPanel() {
  closeMenus();
  refreshMessageSelection();
  document.getElementById("ai-export-panel")?.remove();

  const panel = document.createElement("aside");
  panel.id = "ai-export-panel";
  panel.className = "ai-export-panel";
  panel.setAttribute("aria-label", "ai对话记录一键导出");

  const title = document.createElement("h2");
  title.textContent = "ai对话记录一键导出";

  const count = document.createElement("p");
  count.className = "ai-export-panel-count";

  const format = document.createElement("select");
  format.className = "ai-export-panel-format";
  format.setAttribute("aria-label", "导出格式");
  for (const [value, label] of Object.entries(supportedFormats)) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    format.appendChild(option);
  }

  const presets = document.createElement("div");
  presets.className = "ai-export-panel-presets";
  presets.append(
    panelButton("全选", () => setSelectionPreset("all")),
    panelButton("选择 AI 回复", () => setSelectionPreset("assistant")),
    panelButton("清空", () => setSelectionPreset("none"))
  );

  const actions = document.createElement("div");
  actions.className = "ai-export-panel-actions";
  actions.append(
    panelButton("导出选中", () => {
      window.dispatchEvent(new CustomEvent("ai-export:export", { detail: { format: format.value, scope: "selected" } }));
    }),
    panelButton("关闭", () => panel.remove())
  );

  panel.append(title, count, format, presets, actions);
  document.body.appendChild(panel);
  updateExportPanelCount();
}

function panelButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function setSelectionPreset(preset) {
  const messages = extractConversationFromDocument(document, location.href);
  for (const checkbox of document.querySelectorAll(".ai-export-checkbox")) {
    const message = messages[Number(checkbox.dataset.messageIndex)];
    checkbox.checked = preset === "all" || (preset === "assistant" && message?.role === "assistant");
  }
  updateExportPanelCount();
}

function getSelectedMessageIndexes() {
  return [...document.querySelectorAll(".ai-export-checkbox:checked")]
    .map((checkbox) => Number(checkbox.dataset.messageIndex))
    .filter((index) => Number.isInteger(index))
    .sort((a, b) => a - b);
}

function updateExportPanelCount() {
  const count = document.querySelector(".ai-export-panel-count");
  if (!count) return;
  count.textContent = `已选择 ${getSelectedMessageIndexes().length} 条消息`;
}

function handleDocumentClick(event) {
  if (event.target.closest(".ai-export-menu, .ai-export-panel, .ai-export-message, .ai-export-conversation, .ai-export-select-wrap")) return;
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
  const platform = detectPlatformByUrl(location.href);
  const messages = extractConversationFromDocument(document, location.href);
  if (messages.length === 0) throw new Error("未识别到当前对话。");
  await downloadDocument(createDocumentModel(platform, messages), format);
}

async function exportSingleMessage(messageIndex, format) {
  const platform = detectPlatformByUrl(location.href);
  const messages = extractConversationFromDocument(document, location.href);
  const message = messages[messageIndex];
  if (!message) throw new Error("未识别到这条回答。");
  await downloadDocument(createDocumentModel(platform, [message]), format);
}

async function exportSelectedMessages(format) {
  const platform = detectPlatformByUrl(location.href);
  const messages = extractConversationFromDocument(document, location.href);
  const selectedIndexes = new Set(getSelectedMessageIndexes());
  const selectedMessages = messages.filter((message) => selectedIndexes.has(message.sourceIndex));
  if (selectedMessages.length === 0) throw new Error("请至少勾选一条要导出的消息。");
  await downloadDocument(createDocumentModel(platform, selectedMessages), format);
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
    schemaVersion: "ai-dialog-export.v1",
    title: document.title || `${platform} Conversation`,
    platform,
    sourceUrl: location.href,
    exportedAt: new Date().toISOString(),
    extractionMethod: "dom",
    platformSupportLevel: supportLevelByPlatform[platform] || "unknown",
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

function getMessageElements(documentRef = document, platform = detectPlatformByUrl(location.href)) {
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
  if (format === "word") return textFile(documentModel, "docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", createDocxBlob(documentModel));
  if (format === "pdf") return textFile(documentModel, "html", "text/html;charset=utf-8", renderPdfHtml(documentModel, "standard"));
  if (format === "pdf-print") return textFile(documentModel, "html", "text/html;charset=utf-8", renderPdfHtml(documentModel, "high-fidelity"));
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

function renderPdfHtml(documentModel, mode) {
  const modeClass = mode === "high-fidelity" ? " high-fidelity" : "";
  const printScript = mode === "standard" ? `<script>window.addEventListener("load",()=>setTimeout(()=>window.print(),500));</script>` : "";
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeHtml(documentModel.title)}</title>${pdfDocumentStyles()}</head><body><main class="ai-export-pdf-document${modeClass}"><header class="pdf-header"><h1>${escapeHtml(documentModel.title)}</h1><p class="meta"><strong>Source:</strong> ${escapeHtml(documentModel.platform)}<br><strong>Exported:</strong> ${escapeHtml(documentModel.exportedAt)}</p></header>${documentModel.messages.map(renderPdfMessageHtml).join("")}</main>${printScript}</body></html>`;
}

function renderPdfMessageHtml(message) {
  return `<article class="pdf-message ${escapeHtml(message.role)}"><h2>${escapeHtml(roleLabel(message.role))}</h2>${message.blocks.map(renderPdfBlockHtml).join("")}</article>`;
}

function renderPdfBlockHtml(block) {
  if (block.type === "heading") return `<h${block.level || 3}>${escapeHtml(block.text || "")}</h${block.level || 3}>`;
  if (block.type === "code") return `<pre><code>${escapeHtml(block.code || "")}</code></pre>`;
  if (block.type === "table") return `<table>${(block.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table>`;
  if (block.type === "formula") return `<p class="formula"><code>${escapeHtml(block.value || "")}</code></p>`;
  if (block.type === "quote") return `<blockquote>${splitReadablePdfParagraphs(block.text || "").map((text) => `<p>${escapeHtml(text)}</p>`).join("")}</blockquote>`;
  if (block.type === "list") return `<ul>${(block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  return splitReadablePdfParagraphs(block.text || block.value || "")
    .map((text) => `<p>${escapeHtml(text)}</p>`)
    .join("");
}

function splitReadablePdfParagraphs(text) {
  const normalized = String(text || "").replace(/\s+/g, " ").trim();
  if (!normalized) return [""];

  const parts = normalized
    .split(/(?<=[。！？；])\s*|(?=\s[一二三四五六七八九十]+、)/u)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= 1) return [normalized];

  const paragraphs = [];
  let current = "";
  for (const part of parts) {
    if (current && `${current}${part}`.length > 120) {
      paragraphs.push(current);
      current = part;
    } else {
      current = `${current}${part}`;
    }
  }
  if (current) paragraphs.push(current);
  return paragraphs;
}

function pdfDocumentStyles() {
  return `<style>@page { size: A4; margin: 14mm; }html{background:#fff}body{margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;font-size:15px;line-height:1.75;color:#111827}.ai-export-pdf-document{max-width:760px;margin:0 auto;padding:0;background:#fff}.pdf-header{margin:0 0 18px;padding:0 0 14px;border-bottom:1px solid #e5e7eb}h1{font-size:26px;line-height:1.3;margin:0 0 10px}h2{font-size:16px;line-height:1.4;margin:0 0 10px}h3,h4,h5,h6{margin:14px 0 8px;line-height:1.5}.meta{color:#4b5563;margin:0}.pdf-message{break-inside:auto;page-break-inside:auto;margin:0 0 18px;padding:0 0 12px;border-bottom:1px solid #e5e7eb}.pdf-message p{margin:9px 0;white-space:normal;overflow-wrap:break-word;word-break:normal;text-align:left}pre{margin:10px 0;padding:10px 12px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere;font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.6}table{width:100%;border-collapse:collapse;margin:10px 0;break-inside:auto}td,th{border:1px solid #d1d5db;padding:6px 8px;vertical-align:top;overflow-wrap:anywhere}blockquote{margin:10px 0;padding:1px 0 1px 12px;border-left:3px solid #9ca3af;color:#4b5563}ul,ol{margin:8px 0 8px 22px;padding:0}li{margin:4px 0;overflow-wrap:anywhere}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.ai-export-pdf-document{max-width:760px;padding:0}.pdf-message,table,pre{break-inside:auto;page-break-inside:auto}}</style>`;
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

function createDocxBlob(documentModel) {
  const files = [
    ["[Content_Types].xml", docxContentTypesXml()],
    ["_rels/.rels", docxPackageRelsXml()],
    ["word/_rels/document.xml.rels", docxDocumentRelsXml()],
    ["word/styles.xml", docxStylesXml()],
    ["word/document.xml", docxDocumentXml(documentModel)]
  ];
  return new Blob([createZip(files)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

function docxDocumentXml(documentModel) {
  const body = [
    docxParagraph(documentModel.title, "Title"),
    docxParagraph(`Source: ${documentModel.platform}`),
    docxParagraph(`Exported: ${documentModel.exportedAt}`),
    ...documentModel.messages.flatMap(docxMessageXml)
  ].join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`;
}

function docxMessageXml(message) {
  const roleStyle = message.role === "user" ? "ChatUser" : "ChatAssistant";
  return [
    docxParagraph(roleLabel(message.role), roleStyle),
    ...message.blocks.flatMap(docxBlockXml),
    docxParagraph("", "MessageGap")
  ];
}

function docxBlockXml(block) {
  if (block.type === "heading") return docxParagraph(block.text || "", "Heading1");
  if (block.type === "code") return docxParagraph(block.code || "", "Code");
  if (block.type === "table") return docxTableXml(block.rows || []);
  if (block.type === "list") return (block.items || []).map((item) => docxParagraph(`- ${item}`)).join("");
  return docxSplitReadableParagraphs(block.text || block.value || "")
    .map((text) => docxParagraph(text, block.type === "quote" ? "Quote" : "MessageBody"))
    .join("");
}

function docxSplitReadableParagraphs(text) {
  const normalized = String(text || "").replace(/\s+/g, " ").trim();
  if (!normalized) return [""];

  const parts = normalized
    .split(/(?<=[。！？；])\s*|(?=\s[一二三四五六七八九十]+、)/u)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= 1) return [normalized];

  const paragraphs = [];
  let current = "";
  for (const part of parts) {
    if (current && `${current}${part}`.length > 120) {
      paragraphs.push(current);
      current = part;
    } else {
      current = `${current}${part}`;
    }
  }
  if (current) paragraphs.push(current);
  return paragraphs;
}

function docxParagraph(text, style) {
  const styleXml = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : "";
  return `<w:p>${styleXml}<w:r><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function docxTableXml(rows) {
  return `<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr>${rows.map((row) => `<w:tr>${row.map((cell) => `<w:tc>${docxParagraph(cell)}</w:tc>`).join("")}</w:tr>`).join("")}</w:tbl>`;
}

function docxContentTypesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
}

function docxPackageRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
}

function docxDocumentRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;
}

function docxStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:spacing w:before="180" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="ChatUser"><w:name w:val="Chat User"/><w:pPr><w:spacing w:before="240" w:after="120"/><w:shd w:fill="F8FAFC"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="ChatAssistant"><w:name w:val="Chat Assistant"/><w:pPr><w:spacing w:before="240" w:after="120"/><w:shd w:fill="EFF6FF"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="MessageBody"><w:name w:val="Message Body"/><w:pPr><w:spacing w:before="120" w:after="180" w:line="360" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="23"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="MessageGap"><w:name w:val="Message Gap"/><w:pPr><w:spacing w:after="180"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:pPr><w:spacing w:before="120" w:after="180"/><w:shd w:fill="F3F4F6"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:pPr><w:spacing w:before="120" w:after="180"/><w:ind w:left="360"/></w:pPr></w:style></w:styles>`;
}

function createZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const [name, content] of files) {
    const nameBytes = encoder.encode(name);
    const contentBytes = encoder.encode(content);
    const crc = crc32(contentBytes);
    const localHeader = zipLocalHeader(nameBytes, contentBytes, crc);
    const centralHeader = zipCentralHeader(nameBytes, contentBytes, crc, offset);
    localParts.push(localHeader, nameBytes, contentBytes);
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + contentBytes.length;
  }
  const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
  return concatUint8Arrays([...localParts, ...centralParts, zipEndRecord(files.length, centralSize, offset)]);
}

function zipLocalHeader(nameBytes, contentBytes, crc) {
  const header = new Uint8Array(30);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint32(14, crc, true);
  view.setUint32(18, contentBytes.length, true);
  view.setUint32(22, contentBytes.length, true);
  view.setUint16(26, nameBytes.length, true);
  return header;
}

function zipCentralHeader(nameBytes, contentBytes, crc, offset) {
  const header = new Uint8Array(46);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 20, true);
  view.setUint32(16, crc, true);
  view.setUint32(20, contentBytes.length, true);
  view.setUint32(24, contentBytes.length, true);
  view.setUint16(28, nameBytes.length, true);
  view.setUint32(42, offset, true);
  return header;
}

function zipEndRecord(fileCount, centralSize, centralOffset) {
  const end = new Uint8Array(22);
  const view = new DataView(end.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(8, fileCount, true);
  view.setUint16(10, fileCount, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  return end;
}

function concatUint8Arrays(parts) {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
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
  const base = String(title || "ai对话记录一键导出").replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  return `${base || "ai对话记录一键导出"}.${extension}`;
}

function escapeMarkdownCell(value) {
  return String(value).replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function escapeXml(value) {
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
