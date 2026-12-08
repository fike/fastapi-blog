import { ChevronLeft, ChevronRight } from "lucide-solid";
import { For, Show, createMemo } from "solid-js";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination(props: PaginationProps) {
  const pageNumbers = createMemo(() => {
    const total = props.totalPages;
    const current = props.page;
    const pages: number[] = [];

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    return pages;
  });

  return (
    <Show when={props.totalPages > 1}>
      <nav class="pagination" aria-label="Pagination">
        <button
          type="button"
          class="pagination-btn"
          disabled={props.page <= 1}
          onClick={() => props.onPageChange(props.page - 1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div class="pagination-pages tabular-nums">
          <For each={pageNumbers()}>
            {(num) => (
              <button
                type="button"
                class="pagination-btn"
                aria-current={num === props.page ? "page" : undefined}
                aria-label={`Page ${num}`}
                onClick={() => props.onPageChange(num)}
              >
                {num}
              </button>
            )}
          </For>
        </div>

        <button
          type="button"
          class="pagination-btn"
          disabled={props.page >= props.totalPages}
          onClick={() => props.onPageChange(props.page + 1)}
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>
    </Show>
  );
}
