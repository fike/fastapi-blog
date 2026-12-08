import { useSearchParams } from "@solidjs/router";
import { AlertCircle, RefreshCw, Search } from "lucide-solid";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createResource,
  createSignal,
} from "solid-js";
import { Pagination } from "../components/Pagination";
import { PostCard } from "../components/PostCard";
import { getPosts } from "../lib/api";

const PAGE_SIZE = 10;

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = createSignal("");

  const currentPage = createMemo(() => {
    const raw = Array.isArray(searchParams.page)
      ? searchParams.page[0]
      : searchParams.page;
    const parsed = Number.parseInt(raw ?? "1", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  });

  const [postsData, { refetch }] = createResource(currentPage, (page) =>
    getPosts(page, PAGE_SIZE),
  );

  createEffect(() => {
    document.title = "ABlogsys — Engineering Journal";
  });

  const filteredPosts = createMemo(() => {
    if (postsData.state !== "ready") return [];
    const items = postsData()?.items ?? [];
    const term = query().trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (post) =>
        post.title.toLowerCase().includes(term) ||
        post.summary.toLowerCase().includes(term),
    );
  });

  const totalPages = createMemo(() => {
    if (postsData.state !== "ready") return 1;
    const data = postsData();
    if (!data) return 1;
    if (typeof data.pages === "number" && data.pages > 0) return data.pages;
    return Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  });

  const handlePageChange = (nextPage: number) => {
    setSearchParams({ page: nextPage === 1 ? undefined : String(nextPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="journal-heading">
      <header class="page-header">
        <h1 id="journal-heading" class="page-title">
          Engineering Journal
        </h1>
        <p class="page-subtitle">
          Notes on backend architecture, distributed tracing, and web craft.
        </p>

        <div class="page-meta-row">
          <span class="post-count tabular-nums">
            <Show
              when={postsData.state === "ready" ? postsData() : undefined}
              fallback={postsData.error ? "Archive unavailable" : "Loading archive..."}
            >
              {(data) =>
                `${data().total} ${data().total === 1 ? "article" : "articles"}`
              }
            </Show>
          </span>

          <div class="search-field">
            <span class="search-field-icon" aria-hidden="true">
              <Search size={15} />
            </span>
            <label for="article-filter" class="visually-hidden">
              Filter articles on this page
            </label>
            <input
              id="article-filter"
              type="search"
              class="search-input"
              placeholder="Filter articles..."
              value={query()}
              onInput={(e) => setQuery(e.currentTarget.value)}
            />
          </div>
        </div>
      </header>

      <Show when={postsData.loading}>
        <div class="skeleton-list" aria-busy="true" aria-label="Loading articles">
          <For each={[1, 2, 3, 4]}>
            {() => (
              <div class="skeleton-row">
                <div class="skeleton-bar skeleton-bar-title" />
                <div class="skeleton-bar skeleton-bar-line" />
                <div class="skeleton-bar skeleton-bar-short" />
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={!postsData.loading && postsData.error}>
        <div class="state-panel" role="alert">
          <h2 class="state-title">Unable to load articles</h2>
          <p class="state-description">
            <AlertCircle
              size={15}
              style={{ display: "inline", "vertical-align": "-2px", "margin-right": "6px" }}
              aria-hidden="true"
            />
            {postsData.error instanceof Error
              ? postsData.error.message
              : "An unexpected error occurred while contacting the API."}
          </p>
          <button
            type="button"
            class="btn btn-secondary"
            onClick={() => void refetch()}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </div>
      </Show>

      <Show when={postsData.state === "ready" && postsData()}>
        <Show
          when={filteredPosts().length > 0}
          fallback={
            <div class="state-panel">
              <h2 class="state-title">
                {query().trim() ? "No matching articles" : "No articles published yet"}
              </h2>
              <p class="state-description">
                {query().trim()
                  ? `No articles on page ${currentPage()} matched "${query().trim()}". Clear the filter or browse another page.`
                  : "Articles published through the FastAPI backend will appear here."}
              </p>
              <Show when={query().trim()}>
                <button
                  type="button"
                  class="btn btn-secondary"
                  onClick={() => setQuery("")}
                >
                  Clear filter
                </button>
              </Show>
            </div>
          }
        >
          <ul class="article-list">
            <For each={filteredPosts()}>
              {(post) => <PostCard post={post} />}
            </For>
          </ul>

          <Pagination
            page={currentPage()}
            totalPages={totalPages()}
            onPageChange={handlePageChange}
          />
        </Show>
      </Show>
    </section>
  );
}
