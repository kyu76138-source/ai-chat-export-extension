import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createExportDocumentFromSelection } from "../src/selection/selection.js";

const messages = [
  { id: "m1", platform: "ChatGPT", role: "user", sourceIndex: 0, selected: true, blocks: [{ type: "paragraph", text: "skip" }] },
  { id: "m2", platform: "ChatGPT", role: "assistant", sourceIndex: 1, selected: true, blocks: [{ type: "paragraph", text: "keep" }] }
];

describe("selection export model", () => {
  it("builds an export document from selected message ids only", () => {
    const documentModel = createExportDocumentFromSelection({
      title: "Selected Notes",
      platform: "ChatGPT",
      messages,
      selectedIds: ["m2"],
      exportedAt: "2026-06-02T00:00:00.000Z"
    });

    assert.equal(documentModel.messages.length, 1);
    assert.equal(documentModel.messages[0].id, "m2");
    assert.equal(documentModel.messages[0].blocks[0].text, "keep");
  });

  it("fails fast when no selected messages are provided", () => {
    assert.throws(
      () =>
        createExportDocumentFromSelection({
          title: "Selected Notes",
          platform: "ChatGPT",
          messages,
          selectedIds: []
        }),
      /selectedIds must contain at least one message id/
    );
  });
});
