import { describe, expect, it } from "vitest";
import { estimateReadingTime, formatDate } from "../formatDate";

describe("formatDate", () => {
  it("returns Draft for null, undefined, or invalid dates", () => {
    expect(formatDate(null)).toBe("Draft");
    expect(formatDate(undefined)).toBe("Draft");
    expect(formatDate("not-a-date")).toBe("Draft");
  });

  it("formats valid ISO dates cleanly", () => {
    const formatted = formatDate("2026-03-15T12:00:00Z");
    expect(formatted).toContain("2026");
    expect(formatted).not.toBe("Draft");
  });
});

describe("estimateReadingTime", () => {
  it("returns at least 1 min read for short text", () => {
    expect(estimateReadingTime("Hello world")).toBe("1 min read");
  });

  it("scales reading time by ~220 words per minute", () => {
    const longText = Array.from({ length: 500 }, () => "word").join(" ");
    expect(estimateReadingTime(longText)).toBe("3 min read");
  });
});
