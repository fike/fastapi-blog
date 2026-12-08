import { createEffect, onCleanup } from "solid-js";
import { renderMarkdown } from "../lib/markdown";
import { safeSetHTML } from "../lib/sanitize";

interface MarkdownContentProps {
  markdown: string;
}

export function MarkdownContent(props: MarkdownContentProps) {
  let containerRef: HTMLDivElement | undefined;

  createEffect(() => {
    const el = containerRef;
    const source = props.markdown;
    if (!el) return;

    const renderedHtml = renderMarkdown(source);
    let cancelled = false;

    void safeSetHTML(el, renderedHtml).then(() => {
      if (cancelled) return;
    });

    onCleanup(() => {
      cancelled = true;
    });
  });

  const handleClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    if (target.dataset.codeCopy !== "true") return;

    const wrapper = target.closest(".code-block-wrapper");
    const codeEl = wrapper?.querySelector("pre code");
    if (!codeEl) return;

    void navigator.clipboard?.writeText(codeEl.textContent ?? "").then(() => {
      target.textContent = "Copied";
      window.setTimeout(() => {
        target.textContent = "Copy";
      }, 1800);
    });
  };

  return (
    <div
      ref={containerRef}
      class="prose"
      onClick={handleClick}
    />
  );
}
