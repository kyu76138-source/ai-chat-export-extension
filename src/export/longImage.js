import { escapeHtml } from "./escape.js";

export function createLongImageSvg(documentModel) {
  const width = 960;
  const rows = flattenRows(documentModel);
  const rowHeight = 34;
  const height = Math.max(360, 120 + rows.length * rowHeight);
  const content = rows
    .map((row, index) => `<text x="48" y="${110 + index * rowHeight}" class="${row.kind}">${escapeHtml(row.text)}</text>`)
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .title { font: 700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: #111827; }
    .meta { font: 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: #6b7280; }
    .role { font: 700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: #1f2937; }
    .text { font: 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: #111827; }
    .code { font: 15px Menlo, Consolas, monospace; fill: #374151; }
  </style>
  <rect width="100%" height="100%" fill="#ffffff"/>
  <text x="48" y="48" class="title">${escapeHtml(documentModel.title)}</text>
  <text x="48" y="76" class="meta">${escapeHtml(documentModel.platform)} · ${escapeHtml(documentModel.exportedAt)}</text>
  ${content}
</svg>`;
}

function flattenRows(documentModel) {
  const rows = [];
  for (const message of documentModel.messages) {
    rows.push({ kind: "role", text: roleLabel(message.role) });
    for (const block of message.blocks) {
      if (block.type === "code") {
        rows.push(...splitLines(block.code || "").map((text) => ({ kind: "code", text })));
      } else if (block.type === "table") {
        rows.push(...(block.rows || []).map((row) => ({ kind: "text", text: row.join(" | ") })));
      } else if (block.type === "formula") {
        rows.push({ kind: "code", text: block.value || "" });
      } else if (block.type === "list") {
        rows.push(...(block.items || []).map((item) => ({ kind: "text", text: `- ${item}` })));
      } else {
        rows.push(...splitLines(block.text || "").map((text) => ({ kind: "text", text })));
      }
    }
  }
  return rows.flatMap((row) => wrapRow(row, 96));
}

function splitLines(text) {
  return String(text).split(/\r?\n/).filter((line) => line.length > 0);
}

function wrapRow(row, maxChars) {
  if (row.text.length <= maxChars) {
    return [row];
  }
  const rows = [];
  for (let index = 0; index < row.text.length; index += maxChars) {
    rows.push({ kind: row.kind, text: row.text.slice(index, index + maxChars) });
  }
  return rows;
}

function roleLabel(role) {
  if (role === "user") return "User";
  if (role === "assistant") return "Assistant";
  if (role === "system") return "System";
  if (role === "tool") return "Tool";
  return "Unknown";
}

