import { A, useParams } from "@solidjs/router";
import { ArrowLeft } from "lucide-solid";
import { Show, createEffect, createResource } from "solid-js";
import { MarkdownContent } from "../components/MarkdownContent";
import { ReadingProgress } from "../components/ReadingProgress";
import { ApiError, getPostBySlug, getUserById } from "../lib/api";
import { estimateReadingTime, formatDate } from "../lib/formatDate";
import type { Post } from "../types/api";

interface PostBundle {
  post: Post;
  authorName: string;
}

async function fetchPostBundle(slug: string): Promise<PostBundle> {
  const post = await getPostBySlug(slug);
  let authorName = "Author";

  if (post.author_id !== null) {
    try {
      const user = await getUserById(post.author_id);
      authorName = user.username;
    } catch {
      authorName = `Author #${post.author_id}`;
    }
  }

  return { post, authorName };
}

export function PostPage() {
  const params = useParams<{ slug: string }>();
  const [bundle, { refetch }] = createResource(() => params.slug, fetchPostBundle);

  createEffect(() => {
    if (bundle.state === "ready" && bundle()) {
      document.title = `${bundle()!.post.title} — ABlogsys`;
    } else {
      document.title = "Article — ABlogsys";
    }
  });

  return (
    <>
      <ReadingProgress />

      <A href="/" class="article-back">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to articles
      </A>

      <Show when={bundle.loading}>
        <div class="skeleton-list" aria-busy="true" aria-label="Loading article">
          <div class="skeleton-row">
            <div class="skeleton-bar skeleton-bar-title" />
            <div class="skeleton-bar skeleton-bar-short" />
          </div>
          <div class="skeleton-row">
            <div class="skeleton-bar skeleton-bar-line" />
            <div class="skeleton-bar skeleton-bar-line" />
            <div class="skeleton-bar skeleton-bar-short" />
          </div>
        </div>
      </Show>

      <Show when={!bundle.loading && bundle.error}>
        <div class="state-panel" role="alert">
          <h1 class="state-title">
            {bundle.error instanceof ApiError && bundle.error.status === 404
              ? "Article not found"
              : "Could not load article"}
          </h1>
          <p class="state-description">
            {bundle.error instanceof Error
              ? bundle.error.message
              : "An error occurred while loading this article."}
          </p>
          <div style={{ display: "flex", gap: "0.75rem", "flex-wrap": "wrap" }}>
            <A href="/" class="btn btn-primary">
              Return to archive
            </A>
            <button
              type="button"
              class="btn btn-secondary"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </div>
        </div>
      </Show>

      <Show when={bundle.state === "ready" ? bundle() : undefined}>
        {(data) => (
          <article>
            <header class="article-header">
              <h1 class="article-header-title">{data().post.title}</h1>
              <Show when={data().post.summary}>
                <p class="article-header-summary">{data().post.summary}</p>
              </Show>

              <div class="article-byline tabular-nums">
                <div class="author-badge">
                  <span class="author-avatar" aria-hidden="true">
                    {data().authorName.slice(0, 2)}
                  </span>
                  <span>
                    <span class="author-name">{data().authorName}</span>
                    {" · "}
                    <time dateTime={data().post.published_at ?? undefined}>
                      {formatDate(data().post.published_at)}
                    </time>
                  </span>
                </div>
                <span>{estimateReadingTime(data().post.body)}</span>
              </div>
            </header>

            <MarkdownContent markdown={data().post.body} />
          </article>
        )}
      </Show>
    </>
  );
}
