# Design System — ABlogsys Editorial

## Aesthetic Direction

- **Mode**: **Read** (article index & long-form technical reading) + **Operate** (login, registration, author profile management).
- **Visual World**: Quiet technical journal — warm archival paper in light mode, deep graphite ink in dark mode, paired with a disciplined terracotta-vermilion accent for links, active indicators, and primary actions. No card clutter, no decorative gradients, no kickers/eyebrows above headings.

## Typography

- **Editorial Display / Article Headings**: `Newsreader` (serif, optical size, variable weight 400–600), self-hosted/loaded cleanly — used strictly for the publication masthead and article titles (`h1`, `h2`).
- **UI & Body Prose**: `IBM Plex Sans` (400, 500, 600) — crisp technical legibility for summaries, body paragraphs, labels, buttons, and metadata.
- **Code & Technical Data**: `JetBrains Mono` (400, 500) — used exclusively for inline code, fenced code blocks, timestamps/tabular counts (`font-variant-numeric: tabular-nums`), and slugs.
- **Measure & Rhythm**:
  - Article prose & index container: `max-width: 72ch` (~680–720px).
  - Body text: `1.0625rem` (17px) with `line-height: 1.7` for long-form prose; `0.9375rem` (15px) for UI controls.
  - Heading spacing: more margin above (`2.25rem`) than below (`0.75rem`), `text-wrap: balance`.

## Color System (`color-scheme: light dark` + `light-dark()`)

| Token | Light | Dark | Purpose |
|---|---|---|---|
| `--bg-canvas` | `#faf8f5` | `#121315` | Primary reading surface |
| `--bg-surface` | `#f2efe9` | `#1a1c20` | Secondary panels, code blocks, form wells |
| `--bg-elevated` | `#ffffff` | `#22252b` | Inputs, sticky header backdrop, interactive hover |
| `--text-primary` | `#181715` | `#eeece8` | Headings and body prose (≥12:1 contrast) |
| `--text-secondary` | `#534f49` | `#a6a29a` | Summaries, metadata, captions (≥6:1 contrast) |
| `--text-muted` | `#6e6961` | `#87837c` | Dates, reading time, subtle hints (≥4.6:1 contrast) |
| `--border-subtle` | `#e4dfd6` | `#2a2d34` | Hairline dividers between articles and sections |
| `--border-strong` | `#c8c0b4` | `#3d424d` | Input borders, button frames |
| `--accent` | `#b83b1d` | `#e86a4a` | Primary action, reading progress bar, active links |
| `--accent-hover` | `#962d14` | `#f28568` | Hover state for primary buttons and links |
| `--accent-soft` | `#f8e7e2` | `#321d18` | Selection highlight, subtle focus/active tint |
| `--status-error` | `#b42318` | `#f97066` | Validation & API errors |
| `--status-success` | `#166534` | `#4ade80` | Saved profile / valid state |

## Browser Surfaces

- `::selection`: `--accent-soft` background with `--text-primary` foreground.
- `caret-color`: `--accent`.
- `:focus-visible`: `2px solid var(--accent)` with `outline-offset: 2px`.
- Link underlines: `text-underline-offset: 0.2em`, `text-decoration-thickness: 1px`.
- Tabular numerals: `font-variant-numeric: tabular-nums` for dates, post counts, and pagination.

## Component Rules

- **Article Index**: Hairline-separated editorial list (not boxed cards). Each row shows title, summary, date, and reading time with clear hover transition on title color.
- **Sticky Navigation**: Translucent top bar (`backdrop-filter: blur(12px)`) with hairline bottom border, brand wordmark, 3 primary routes (`Articles`, `Profile`, `Sign in` / `@username`), and a two-state system-aware theme toggle.
- **Code Blocks**: Subtle surface container (`--bg-surface`), full hairline border, language label + copy button in header bar, horizontal scroll with clean padding.
- **Forms**: Labels above inputs, hints above inputs, post-interaction `:user-invalid` validation with explicit icon + error text below, synchronized `aria-invalid` and `aria-describedby`.
- **Motion**: `150ms–200ms` cubic-bezier transitions for state feedback; native CSS scroll-driven reading progress bar on article pages (disabled under `prefers-reduced-motion: reduce`).
