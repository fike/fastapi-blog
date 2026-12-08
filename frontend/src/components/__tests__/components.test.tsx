import { fireEvent, render, screen } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "../Pagination";
import { ThemeToggle } from "../ThemeToggle";

describe("Pagination", () => {
  it("renders nothing when totalPages <= 1", () => {
    const { container } = render(() => (
      <Pagination page={1} totalPages={1} onPageChange={() => {}} />
    ));
    expect(container.querySelector("nav")).toBeNull();
  });

  it("disables Previous on page 1 and invokes onPageChange for Next and page buttons", async () => {
    const onPageChange = vi.fn();
    render(() => (
      <Pagination page={1} totalPages={4} onPageChange={onPageChange} />
    ));

    const prevBtn = screen.getByRole("button", { name: /previous/i });
    const nextBtn = screen.getByRole("button", { name: /next/i });
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    await fireEvent.click(nextBtn);
    expect(onPageChange).toHaveBeenCalledWith(2);

    const page3 = screen.getByRole("button", { name: "Page 3" });
    await fireEvent.click(page3);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    const meta = document.createElement("meta");
    meta.name = "color-scheme";
    meta.content = "light dark";
    document.head.replaceChildren(meta);
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: false,
        media: "(prefers-color-scheme: dark)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    });
  });

  it("toggles from system light to dark override and back to system default", async () => {
    render(() => <ThemeToggle />);
    const button = screen.getByRole("button");
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

    await fireEvent.click(button);
    expect(localStorage.getItem("color-scheme")).toBe("dark");
    expect(meta?.content).toBe("dark");

    await fireEvent.click(button);
    expect(localStorage.getItem("color-scheme")).toBeNull();
    expect(meta?.content).toBe("light dark");
  });
});
