import { A } from "@solidjs/router";
import { estimateReadingTime, formatDate } from "../lib/formatDate";
import type { Post } from "../types/api";

interface PostCardProps {
  post: Post;
}

export function PostCard(props: PostCardProps) {
  const href = () => `/posts/${encodeURIComponent(props.post.slug ?? "")}`;

  return (
    <li class="article-item">
      <A href={href()} class="article-link">
        <div class="article-row">
          <h2 class="article-title">{props.post.title}</h2>
          <time
            class="article-date tabular-nums"
            dateTime={props.post.published_at ?? undefined}
          >
            {formatDate(props.post.published_at)}
          </time>
        </div>
        <p class="article-summary">{props.post.summary}</p>
        <div class="article-footer-meta tabular-nums">
          <span>{estimateReadingTime(props.post.body)}</span>
        </div>
      </A>
    </li>
  );
}
