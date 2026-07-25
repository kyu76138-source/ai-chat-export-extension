import { createLongImageSvg } from "./longImage.js";
import { createDocxBlob } from "./docx.js";
import { renderMarkdown } from "./markdown.js";
import { renderWordHtml } from "./word.js";

export const supportedExportFormats = ["word", "pdf", "pdf-print", "markdown", "html", "txt", "json", "excel", "ppt", "long-image"];

export function createExportFile(documentModel, format) {
  if (format === "markdown") {
    return {
      filename: safeFilename(documentModel.title, "md"),
      mimeType: "text/markdown;charset=utf-8",
      content: renderMarkdown(documentModel)
    };
  }
  if (format === "word") {
    return {
      filename: safeFilename(documentModel.title, "docx"),
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      content: createDocxBlob(documentModel)
    };
  }
  if (format === "pdf") {
    return {
      filename: safeFilename(documentModel.title, "html"),
      mimeType: "text/html;charset=utf-8",
      content: renderPdfHtml(documentModel, "standard")
    };
  }
  if (format === "pdf-print") {
    return {
      filename: safeFilename(documentModel.title, "html"),
      mimeType: "text/html;charset=utf-8",
      content: renderPdfHtml(documentModel, "high-fidelity")
    };
  }
  if (format === "html") {
    return {
      filename: safeFilename(documentModel.title, "html"),
      mimeType: "text/html;charset=utf-8",
      content: renderWordHtml(documentModel)
    };
  }
  if (format === "txt") {
    return {
      filename: safeFilename(documentModel.title, "txt"),
      mimeType: "text/plain;charset=utf-8",
      content: renderPlainText(documentModel)
    };
  }
  if (format === "json") {
    return {
      filename: safeFilename(documentModel.title, "json"),
      mimeType: "application/json;charset=utf-8",
      content: JSON.stringify(documentModel, null, 2)
    };
  }
  if (format === "excel") {
    return {
      filename: safeFilename(documentModel.title, "xls"),
      mimeType: "application/vnd.ms-excel;charset=utf-8",
      content: renderExcelHtml(documentModel)
    };
  }
  if (format === "ppt") {
    return {
      filename: safeFilename(documentModel.title, "ppt"),
      mimeType: "application/vnd.ms-powerpoint;charset=utf-8",
      content: renderPowerPointHtml(documentModel)
    };
  }
  if (format === "long-image") {
    return {
      filename: safeFilename(documentModel.title, "svg"),
      mimeType: "image/svg+xml;charset=utf-8",
      content: createLongImageSvg(documentModel)
    };
  }
  throw new Error(`unsupported export format: ${format}`);
}

function renderPdfHtml(documentModel, mode) {
  const modeClass = mode === "high-fidelity" ? " high-fidelity" : "";
  const printScript = mode === "standard" ? `<script>window.addEventListener("load", () => setTimeout(() => window.print(), 500));</script>` : "";
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(documentModel.title)}</title>
  ${pdfDocumentStyles()}
</head>
<body>
  <main class="ai-export-pdf-document${modeClass}">
    <header class="pdf-header">
      <h1>${escapeHtml(documentModel.title)}</h1>
      <p class="meta"><strong>Source:</strong> ${escapeHtml(documentModel.platform)}<br><strong>Exported:</strong> ${escapeHtml(documentModel.exportedAt)}</p>
    </header>
    ${documentModel.messages.map(renderPdfMessage).join("\n")}
  </main>
  ${printScript}
</body>
</html>`;
}

function renderPdfMessage(message) {
  return `<article class="pdf-message ${escapeHtml(message.role)}">
  <h2>${escapeHtml(roleLabel(message.role))}</h2>
  ${message.blocks.map(renderPdfBlock).join("\n")}
</article>`;
}

function renderPdfBlock(block) {
  if (block.type === "heading") {
    const level = Math.min(Math.max(block.level || 3, 2), 6);
    return `<h${level}>${escapeHtml(block.text || "")}</h${level}>`;
  }
  if (block.type === "code") {
    return `<pre><code>${escapeHtml(block.code || "")}</code></pre>`;
  }
  if (block.type === "table") {
    return renderPdfTable(block.rows || []);
  }
  if (block.type === "formula") {
    return `<p class="formula"><code>${escapeHtml(block.value || "")}</code></p>`;
  }
  if (block.type === "quote") {
    return `<blockquote>${splitReadableParagraphs(block.text || "").map((text) => `<p>${escapeHtml(text)}</p>`).join("")}</blockquote>`;
  }
  if (block.type === "list") {
    return `<ul>${(block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }
  return splitReadableParagraphs(block.text || block.value || "")
    .map((text) => `<p>${escapeHtml(text)}</p>`)
    .join("");
}

function renderPdfTable(rows) {
  return `<table>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</table>`;
}

function splitReadableParagraphs(text) {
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
  return `<style>
    @page { size: A4; margin: 14mm; }
    html { background: #ffffff; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Heiti SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
      font-size: 15px;
      line-height: 1.75;
      color: #111827;
    }
    .ai-export-pdf-document {
      max-width: 760px;
      margin: 0 auto;
      padding: 0;
      background: #ffffff;
    }
    .pdf-header {
      margin: 0 0 18px;
      padding: 0 0 14px;
      border-bottom: 1px solid #e5e7eb;
    }
    h1 { font-size: 26px; line-height: 1.3; margin: 0 0 10px; }
    h2 { font-size: 16px; line-height: 1.4; margin: 0 0 10px; }
    h3, h4, h5, h6 { margin: 14px 0 8px; line-height: 1.5; }
    .meta { color: #4b5563; margin: 0; }
    .pdf-message {
      break-inside: auto;
      page-break-inside: auto;
      margin: 0 0 18px;
      padding: 0 0 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    .pdf-message p {
      margin: 9px 0;
      white-space: normal;
      overflow-wrap: break-word;
      word-break: normal;
      text-align: left;
    }
    pre {
      margin: 10px 0;
      padding: 10px 12px;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-family: Menlo, Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      break-inside: auto;
    }
    td, th {
      border: 1px solid #d1d5db;
      padding: 6px 8px;
      vertical-align: top;
      overflow-wrap: anywhere;
    }
    blockquote {
      margin: 10px 0;
      padding: 1px 0 1px 12px;
      border-left: 3px solid #9ca3af;
      color: #4b5563;
    }
    ul, ol { margin: 8px 0 8px 22px; padding: 0; }
    li { margin: 4px 0; overflow-wrap: anywhere; }
    @media print {
      body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .ai-export-pdf-document { max-width: 760px; padding: 0; }
      .pdf-message, table, pre { break-inside: auto; page-break-inside: auto; }
    }
  </style>`;
}

function renderPlainText(documentModel) {
  const lines = [documentModel.title, `Source: ${documentModel.platform}`, `Exported: ${documentModel.exportedAt}`, ""];
  for (const message of documentModel.messages) {
    lines.push(`[${message.role}]`);
    for (const block of message.blocks) {
      if (block.type === "table") {
        lines.push(...(block.rows || []).map((row) => row.join("\t")));
      } else if (block.type === "list") {
        lines.push(...(block.items || []).map((item) => `- ${item}`));
      } else {
        lines.push(block.text || block.code || block.value || "");
      }
    }
    lines.push("");
  }
  return lines.join("\n");
}

function renderExcelHtml(documentModel) {
  const rows = [
    ["Platform", "Role", "Order", "Text", "Code Blocks", "Tables"],
    ...documentModel.messages.map((message) => [
      documentModel.platform,
      message.role,
      String(message.sourceIndex + 1),
      flattenMessageText(message),
      String(message.blocks.filter((block) => block.type === "code").length),
      String(message.blocks.filter((block) => block.type === "table").length)
    ])
  ];
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><table>${rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("")}</table></body></html>`;
}

function renderPowerPointHtml(documentModel) {
  const slides = documentModel.messages
    .map(
      (message) => `<section style="page-break-after:always;padding:40px;font-family:Arial,sans-serif;">
<h1>${escapeHtml(roleLabel(message.role))}</h1>
<pre style="white-space:pre-wrap;font-size:20px;">${escapeHtml(flattenMessageText(message))}</pre>
</section>`
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(documentModel.title)}</title></head><body>${slides}</body></html>`;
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

function roleLabel(role) {
  if (role === "user") return "User";
  if (role === "assistant") return "Assistant";
  if (role === "system") return "System";
  if (role === "tool") return "Tool";
  return "Unknown";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function safeFilename(title, extension) {
  const base = String(title || "ai对话记录一键导出")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${base || "ai对话记录一键导出"}.${extension}`;
}
