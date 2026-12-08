import { Moon, Sun } from "lucide-solid";
import { onCleanup, onMount } from "solid-js";

const STORAGE_KEY = "color-scheme";

function getMetaTag(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function getSystemScheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme(): "light" | "dark" | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applyScheme(scheme: "light" | "dark" | null): void {
  const meta = getMetaTag();
  if (meta) {
    meta.content = scheme ?? "light dark";
  }
}

export function ThemeToggle() {
  const handleToggle = () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target: "light" | "dark" = current === "dark" ? "light" : "dark";

    if (target === system) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      applyScheme(null);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage errors
      }
      applyScheme(target);
    }
  };

  onMount(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next =
          event.newValue === "light" || event.newValue === "dark"
            ? event.newValue
            : null;
        applyScheme(next);
      }
    };

    window.addEventListener("storage", onStorage);
    onCleanup(() => window.removeEventListener("storage", onStorage));
  });

  return (
    <button type="button" class="theme-toggle" onClick={handleToggle}>
      <span class="icon-to-light" aria-hidden="true">
        <Sun size={17} strokeWidth={1.75} />
      </span>
      <span class="icon-to-light visually-hidden">Switch to light theme</span>
      <span class="icon-to-dark" aria-hidden="true">
        <Moon size={17} strokeWidth={1.75} />
      </span>
      <span class="icon-to-dark visually-hidden">Switch to dark theme</span>
    </button>
  );
}
