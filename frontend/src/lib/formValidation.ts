/**
 * Synchronizes ARIA invalid & describedby state with CSS :user-invalid
 * following Modern Web Guidance accessible form validation patterns.
 */

export function attachAccessibleValidation(form: HTMLFormElement): () => void {
  const linkError = (el: HTMLElement, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length > 0) {
      el.setAttribute("aria-describedby", ids.join(" "));
    } else {
      el.removeAttribute("aria-describedby");
    }
  };

  const syncControl = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches("input, select, textarea")) return;

    const invalid = target.matches(":user-invalid");
    target.setAttribute("aria-invalid", invalid ? "true" : "false");
    linkError(target, invalid);
  };

  form.querySelectorAll<HTMLElement>("input, select, textarea").forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });

  const onBlur = (e: FocusEvent) => syncControl(e.target);
  const onInput = (e: Event) => syncControl(e.target);
  const onInvalid = (e: Event) => {
    if (e.target instanceof HTMLElement) {
      e.target.setAttribute("aria-invalid", "true");
      linkError(e.target, true);
    }
  };

  form.addEventListener("blur", onBlur, true);
  form.addEventListener("input", onInput);
  form.addEventListener("invalid", onInvalid, true);

  return () => {
    form.removeEventListener("blur", onBlur, true);
    form.removeEventListener("input", onInput);
    form.removeEventListener("invalid", onInvalid, true);
  };
}
