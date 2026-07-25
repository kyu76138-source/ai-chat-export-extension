import { escapeMarkdownCell } from "./escape.js";

export function renderMarkdown(documentModel) {
  const lines = [`# ${documentModel.title}`, "", `Source: ${documentModel.platform}`, `Exported: ${documentModel.exportedAt}`, ""];

  for (const message of documentModel.messages) {
    lines.push(`## ${roleLabel(message.role)}`, "");
    for (const block of message.blocks) {
      lines.push(...renderMarkdownBlock(block), "");
    }
  }

  return lines.join("\n").replace(/\n{4,}/g, "\n\n\n").trim() + "\n";
}

function renderMarkdownBlock(block) {
  if (block.type === "heading") {
    const level = Math.min(Math.max(block.level || 2, 1), 6);
    return [`${"#".repeat(level)} ${block.text}`];
  }
  if (block.type === "code") {
    return [`\`\`\`${block.language || ""}`, block.code || "", "```"];
  }
  if (block.type === "table") {
    return renderMarkdownTable(block.rows || []);
  }
  if (block.type === "formula") {
    return ["$$", block.value || "", "$$"];
  }
  if (block.type === "quote") {
    return String(block.text || "").split("\n").map((line) => `> ${line}`);
  }
  if (block.type === "list") {
    return (block.items || []).map((item) => `- ${item}`);
  }
  return [block.text || ""];
}

function renderMarkdownTable(rows) {
  if (rows.length === 0) {
    return [];
  }
  const width = Math.max(...rows.map((row) => row.length));
  const normalizedRows = rows.map((row) => Array.from({ length: width }, (_, index) => escapeMarkdownCell(row[index] || "")));
  const header = normalizedRows[0];
  const separator = header.map(() => "---");
  const body = normalizedRows.slice(1);

  return [formatTableRow(header), formatTableRow(separator), ...body.map(formatTableRow)];
}

function formatTableRow(row) {
  return `| ${row.join(" | ")} |`;
}

function roleLabel(role) {
  if (role === "user") return "User";
  if (role === "assistant") return "Assistant";
  if (role === "system") return "System";
  if (role === "tool") return "Tool";
  return "Unknown";
}

