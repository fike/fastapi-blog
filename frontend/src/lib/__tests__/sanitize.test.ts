import { describe, expect, it } from "vitest";
import { safeSetHTML } from "../sanitize";

describe("safeSetHTML", () => {
  it("strips script tags, event handlers, and javascript: URLs", async () => {
    const container = document.createElement("div");
    const dirty = [
      "<p>Safe content</p>",
      "<script>window.__xss = true</script>",
      '<img src="x" onerror="alert(1)" alt="pic" />',
      '<a href="javascript:alert(1)">Bad Link</a>',
    ].join("");

    await safeSetHTML(container, dirty);

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("p")?.textContent).toBe("Safe content");
    const img = container.querySelector("img");
    expect(img?.getAttribute("onerror")).toBeNull();
    const link = container.querySelector("a");
    expect(link?.getAttribute("href")).toBeNull();
  });

  it("preserves safe markdown elements and copy button attributes", async () => {
    const container = document.createElement("div");
    const safeHtml =
      '<div class="code-block-wrapper"><button type="button" class="code-copy-btn" data-code-copy="true" aria-label="Copy code">Copy</button><pre><code class="hljs">const x = 1;</code></pre></div>';

    await safeSetHTML(container, safeHtml);

    const btn = container.querySelector("button");
    expect(btn).not.toBeNull();
    expect(btn?.getAttribute("data-code-copy")).toBe("true");
    expect(btn?.getAttribute("aria-label")).toBe("Copy code");
  });
});
