/**
 * Safe HTML insertion following Modern Web Guidance:
 * Uses native Element.prototype.setHTML() when available, with lazy-loaded
 * DOMPurify fallback for browsers without the Sanitizer API.
 */

const ALLOWED_ELEMENTS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "em",
  "del",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "div",
  "span",
  "button",
];

const ALLOWED_ATTRIBUTES = [
  "id",
  "class",
  "href",
  "src",
  "alt",
  "title",
  "target",
  "rel",
  "type",
  "aria-label",
  "data-code-copy",
];

type SanitizerElement = Element & {
  setHTML?: (
    input: string,
    options?: { sanitizer?: { elements: string[]; attributes: string[] } },
  ) => void;
};

let domPurifyPromise: Promise<typeof import("dompurify").default> | undefined;

function loadDOMPurify() {
  domPurifyPromise ??= import("dompurify").then((mod) => mod.default);
  return domPurifyPromise;
}

export async function safeSetHTML(el: HTMLElement, html: string): Promise<void> {
  const candidate = el as SanitizerElement;

  if (typeof candidate.setHTML === "function") {
    candidate.setHTML(html, {
      sanitizer: {
        elements: ALLOWED_ELEMENTS,
        attributes: ALLOWED_ATTRIBUTES,
      },
    });
    return;
  }

  const DOMPurify = await loadDOMPurify();
  const fragment = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ALLOWED_ELEMENTS,
    ALLOWED_ATTR: ALLOWED_ATTRIBUTES,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    ADD_ATTR: ["aria-label", "data-code-copy"],
    RETURN_DOM_FRAGMENT: true,
  });

  if (fragment) {
    el.replaceChildren(fragment);
  } else {
    el.replaceChildren();
  }
}
