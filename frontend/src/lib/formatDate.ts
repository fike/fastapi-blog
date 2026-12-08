export function formatDate(date: string | null | undefined): string {
  if (!date) return "Draft";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Draft";

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}
