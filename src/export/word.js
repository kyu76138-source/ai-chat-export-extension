import { escapeHtml } from "./escape.js";

export function renderWordHtml(documentModel) {
  const body = documentModel.messages.map(renderMessage).join("\n");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(documentModel.title)}</title>
  <style>
    html { background: #f8fafc; }
    body {
      margin: 0;
      font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "Arial Unicode MS", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 16px;
      line-height: 1.75;
      color: #111827;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
    }
    .ai-export-document {
      max-width: 860px;
      margin: 0 auto;
      padding: 40px 44px;
      background: #ffffff;
    }
    .meta { color: #4b5563; margin-bottom: 28px; }
    h1 { font-size: 28px; line-height: 1.3; margin: 0 0 18px; }
    h2 { font-size: 18px; margin-top: 28px; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; }
    p { margin: 12px 0; overflow-wrap: anywhere; }
    pre { font-family: Menlo, Consolas, monospace; background: #f3f4f6; padding: 12px; white-space: pre-wrap; }
    table { border-collapse: collapse; margin: 12px 0; }
    th, td { border: 1px solid #d1d5db; padding: 6px 8px; }
    blockquote { border-left: 3px solid #9ca3af; padding-left: 12px; color: #4b5563; }
    @media print {
      html { background: #ffffff; }
      .ai-export-document { max-width: 860px; padding: 0; }
      pre, table, section { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="ai-export-document">
  <h1>${escapeHtml(documentModel.title)}</h1>
  <p class="meta"><strong>Source:</strong> ${escapeHtml(documentModel.platform)}<br><strong>Exported:</strong> ${escapeHtml(documentModel.exportedAt)}</p>
  ${body}
  </div>
</body>
</html>`;
}

function renderMessage(message) {
  return `<section>
  <h2>${escapeHtml(roleLabel(message.role))}</h2>
  ${message.blocks.map(renderBlock).join("\n")}
</section>`;
}

function renderBlock(block) {
  if (block.type === "heading") {
    const level = Math.min(Math.max(block.level || 3, 1), 6);
    return `<h${level}>${escapeHtml(block.text || "")}</h${level}>`;
  }
  if (block.type === "code") {
    return `<pre><code>${escapeHtml(block.code || "")}</code></pre>`;
  }
  if (block.type === "table") {
    return renderTable(block.rows || []);
  }
  if (block.type === "formula") {
    return `<p><code>${escapeHtml(block.value || "")}</code></p>`;
  }
  if (block.type === "quote") {
    return `<blockquote>${escapeHtml(block.text || "")}</blockquote>`;
  }
  if (block.type === "list") {
    return `<ul>${(block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }
  return `<p>${escapeHtml(block.text || "")}</p>`;
}

function renderTable(rows) {
  return `<table>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table>`;
}

function roleLabel(role) {
  if (role === "user") return "User";
  if (role === "assistant") return "Assistant";
  if (role === "system") return "System";
  if (role === "tool") return "Tool";
  return "Unknown";
}
