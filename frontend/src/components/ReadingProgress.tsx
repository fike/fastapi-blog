import { onCleanup, onMount } from "solid-js";

export function ReadingProgress() {
  let barRef: HTMLDivElement | undefined;

  onMount(() => {
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) {
      return;
    }

    const updateProgress = () => {
      if (!barRef) return;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      barRef.style.transform = `scaleX(${progress})`;
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    onCleanup(() => window.removeEventListener("scroll", updateProgress));
  });

  return <div ref={barRef} class="reading-progress" aria-hidden="true" />;
}
