# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + SolidJS SPA (`@solidjs/router` + TypeScript + modern CSS with design tokens), consuming the FastAPI REST API (`backend/app/routers/posts.py`, `backend/app/routers/users.py`).

## Users

- **Primary readers**: Software engineers and technical readers browsing and reading long-form Markdown articles with code blocks, tables, and structured headings.
- **Authors / registered users**: Technical writers who sign in via FastAPI OAuth2 (`/token`), view their author profile and published posts (`/users/me/posts`), and update account details (`/users/{username}`).

## Product Purpose

**ABlogsys (fastapi-blog)** is an editorial technical blog platform backed by FastAPI, PostgreSQL, and OpenTelemetry. The SolidJS frontend exists to deliver a fast, distraction-free reading experience with real server-backed pagination, clean Markdown/code presentation, dark/light theme support, and authenticated author account workflows.

## Positioning

A lean, fine-grained reactive technical publication powered by SolidJS and modern web platform APIs (zero heavy UI framework bloat), pairing editorial reading comfort with direct FastAPI integration.

## Operating Context

- Runs locally via Vite dev server (`bun run dev`, port `3000`) proxying `/api` to FastAPI (`http://localhost:8000` or `http://backend:8000` in Docker Compose).
- Runs in Docker via `deployments/Dockerfile_frontend_dev` and `deployments/docker-compose-dev.yaml`.
- Consumes FastAPI pagination (`GET /posts?page=N&size=M`), single-post lookup (`GET /posts/{slug}`), author lookup (`GET /users/user?user_id=...` / `?username=...`), OAuth2 login (`POST /token`), registration (`POST /users`), authenticated user posts (`GET /users/me/posts`), and profile updates (`PUT /users/{username}`).

## Capabilities and Constraints

- **Confirmed capabilities**:
  - Home article index with real URL-synced pagination (`?page=N`), article count, client-side quick filter on current page, and graceful loading/empty/error states.
  - Article reader (`/posts/:slug` and legacy `/:slug` compatibility) with sanitized GFM Markdown rendering, syntax-highlighted code blocks with copy button, heading anchor links, reading time, author metadata, and scroll reading progress indicator.
  - Sign-in & registration (`/login`) backed by FastAPI `POST /token` and `POST /users` with accessible post-interaction validation.
  - Author profile (`/profile`) displaying user info, editable profile form (`PUT /users/{username}`), and the author's published posts (`GET /users/me/posts`).
  - Persistent light/dark color-scheme toggle respecting system preference by default.
- **Constraints**:
  - No heavy React/Chakra runtime; use TypeScript + SolidJS + modern CSS custom properties.
  - Untrusted Markdown/HTML must be sanitized before DOM insertion.
  - Must pass Uirapia AppSec scan (`make sast`), TypeScript strict checking, and Vite production build.

## Brand Commitments

- Name: **ABlogsys** (FastAPI + SolidJS technical publication).
- Tone: Clear, technical, understated editorial voice.

## Evidence on Hand

- FastAPI backend routers in `backend/app/routers/posts.py` and `backend/app/routers/users.py`.
- Previous Next.js + Chakra UI implementation in `frontend/` (being replaced).
- No pre-existing photography or brand illustrations; avoid fabricating testimonials, fake metrics, or stock marketing fluff.

## Product Principles

1. **Reading comes first**: Generous typographic hierarchy, 65–72ch prose measure, and clean code blocks take priority over chrome.
2. **Honest states**: Every route handles loading (skeletons), empty data, offline backend, and validation errors clearly with recovery actions.
3. **Web platform native**: Prefer native CSS (`light-dark()`, `:user-invalid`, `animation-timeline: scroll()`), semantic HTML, and native Sanitizer API (with fallback) over unnecessary packages.
4. **Fine-grained reactivity**: Follow idiomatic SolidJS patterns (signals, resources, `<Show>`, `<For>`, no prop destructuring).

## Accessibility & Inclusion

- WCAG AA contrast (≥4.5:1 body text, ≥3:1 large text and UI controls) in both light and dark modes.
- Full keyboard navigation, skip-to-content link, visible `:focus-visible` outlines, and synchronized `aria-invalid` / `aria-describedby` form errors.
- Respect `prefers-reduced-motion: reduce` and `prefers-color-scheme`.
