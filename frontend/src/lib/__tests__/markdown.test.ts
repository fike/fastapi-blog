import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../markdown";

describe("renderMarkdown", () => {
  it("adds slugified ids to headings", () => {
    const html = renderMarkdown("## FastAPI & SolidJS Architecture!");
    expect(html).toContain('<h2 id="fastapi-solidjs-architecture">');
  });

  it("marks external links with target=_blank and rel=noopener noreferrer", () => {
    const html = renderMarkdown("[SolidJS](https://solidjs.com) and [Home](/)");
    expect(html).toContain(
      '<a href="https://solidjs.com" target="_blank" rel="noopener noreferrer">SolidJS</a>',
    );
    expect(html).toContain('<a href="/">Home</a>');
  });

  it("renders fenced code blocks with highlight.js and copy button", () => {
    const html = renderMarkdown("```python\ndef hello():\n    return 42\n```");
    expect(html).toContain('class="code-block-wrapper"');
    expect(html).toContain('data-code-copy="true"');
    expect(html).toContain("hljs-keyword");
  });
});
