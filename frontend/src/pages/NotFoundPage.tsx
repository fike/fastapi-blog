import { A } from "@solidjs/router";
import { createEffect } from "solid-js";

export function NotFoundPage() {
  createEffect(() => {
    document.title = "Page not found — ABlogsys";
  });

  return (
    <section class="state-panel">
      <h1 class="state-title">Page not found</h1>
      <p class="state-description">
        The article or route you requested does not exist or may have moved.
      </p>
      <A href="/" class="btn btn-primary">
        Return to articles
      </A>
    </section>
  );
}
