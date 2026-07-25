import { createExportDocument } from "../model/exportModel.js";

export function createExportDocumentFromSelection({ title, platform, messages, selectedIds, exportedAt }) {
  if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
    throw new Error("selectedIds must contain at least one message id");
  }
  const selectedIdSet = new Set(selectedIds);
  const selectedMessages = messages.filter((message) => selectedIdSet.has(message.id));
  if (selectedMessages.length === 0) {
    throw new Error(`selectedIds did not match any messages: ${selectedIds.join(", ")}`);
  }

  return createExportDocument({
    title,
    platform,
    exportedAt,
    messages: selectedMessages.map((message) => ({ ...message, selected: true }))
  });
}

