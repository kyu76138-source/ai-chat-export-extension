import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createLongImageSvg } from "../src/export/longImage.js";
import { renderMarkdown } from "../src/export/markdown.js";
import { renderWordHtml } from "../src/export/word.js";

const documentFixture = {
  title: "Research Chat",
  platform: "ChatGPT",
  exportedAt: "2026-06-02T00:00:00.000Z",
  messages: [
    {
      id: "m1",
      platform: "ChatGPT",
      role: "user",
      sourceIndex: 0,
      selected: true,
      blocks: [{ type: "paragraph", text: "Compare two options." }]
    },
    {
      id: "m2",
      platform: "ChatGPT",
      role: "assistant",
      sourceIndex: 1,
      selected: true,
      blocks: [
        { type: "heading", level: 2, text: "Result" },
        { type: "code", language: "ts", code: "const answer = 42;" },
        {
          type: "table",
          rows: [
            ["Option", "Score"],
            ["A", "8"],
            ["B", "6"]
          ]
        },
        { type: "formula", notation: "latex", value: "E = mc^2" }
      ]
    }
  ]
};

describe("export renderers", () => {
  it("renders selected conversation content as Markdown with code, table, and formula fidelity", () => {
    const markdown = renderMarkdown(documentFixture);

    assert.match(markdown, /# Research Chat/);
    assert.match(markdown, /## User/);
    assert.match(markdown, /Compare two options\./);
    assert.match(markdown, /```ts\nconst answer = 42;\n```/);
    assert.match(markdown, /\| Option \| Score \|/);
    assert.match(markdown, /\| --- \| --- \|/);
    assert.match(markdown, /\$\$\nE = mc\^2\n\$\$/);
  });

  it("renders Word-compatible HTML with editable table and monospaced code", () => {
    const html = renderWordHtml(documentFixture);

    assert.match(html, /<html/);
    assert.match(html, /Research Chat/);
    assert.match(html, /<pre/);
    assert.match(html, /const answer = 42;/);
    assert.match(html, /<table/);
    assert.match(html, /<td>A<\/td>/);
  });

  it("renders a long-image SVG payload with escaped conversation text", () => {
    const svg = createLongImageSvg(documentFixture);

    assert.match(svg, /<svg/);
    assert.match(svg, /Research Chat/);
    assert.match(svg, /Compare two options\./);
    assert.match(svg, /const answer = 42;/);
  });
});
