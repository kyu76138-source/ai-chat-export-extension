import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../src/export/markdown";
import { renderWordHtml } from "../src/export/word";
import { createLongImageSvg } from "../src/export/longImage";
import type { ExportDocument } from "../src/model/exportModel";

const documentFixture: ExportDocument = {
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

    expect(markdown).toContain("# Research Chat");
    expect(markdown).toContain("## User");
    expect(markdown).toContain("Compare two options.");
    expect(markdown).toContain("```ts\nconst answer = 42;\n```");
    expect(markdown).toContain("| Option | Score |");
    expect(markdown).toContain("| --- | --- |");
    expect(markdown).toContain("$$\nE = mc^2\n$$");
  });

  it("renders Word-compatible HTML with editable table and monospaced code", () => {
    const html = renderWordHtml(documentFixture);

    expect(html).toContain("<html");
    expect(html).toContain("Research Chat");
    expect(html).toContain("<pre");
    expect(html).toContain("const answer = 42;");
    expect(html).toContain("<table");
    expect(html).toContain("<td>A</td>");
  });

  it("renders a long-image SVG payload with escaped conversation text", () => {
    const svg = createLongImageSvg(documentFixture);

    expect(svg).toContain("<svg");
    expect(svg).toContain("Research Chat");
    expect(svg).toContain("Compare two options.");
    expect(svg).toContain("const answer = 42;");
  });
});
