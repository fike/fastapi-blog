---
name: solidjs-migration
description: "Guides migrating React/Next.js components, routing, data fetching, and styling to idiomatic Vite + SolidJS + TypeScript."
license: Apache-2.0
---

# Skill: SolidJS Migration Playbook

Use this skill when migrating legacy React/Next.js code or building new SolidJS features in `frontend/`.

## Core Translation Rules (React/Next.js → SolidJS)

| React / Next.js | Idiomatic SolidJS |
|---|---|
| `useState(v)` | `const [val, setVal] = createSignal(v)` — read via `val()` |
| `useMemo(() => ..., [deps])` | `const derived = createMemo(() => ...)` — auto-tracked, no dep array |
| `useEffect(() => ..., [deps])` | `createEffect(() => ...)` or `onMount` / `onCleanup` |
| `props` destructuring `({ title })` | **NEVER destructure props**; read `props.title` or use `splitProps` |
| `items.map(x => <Row key={x.id} />)` | `<For each={items()}>{(item) => <Row item={item} />}</For>` |
| `{cond && <Comp />}` | `<Show when={cond()} fallback={<Fallback />}>...</Show>` |
| `next/link` `<Link href="...">` | `@solidjs/router` `<A href="...">` |
| `getStaticProps` / `getServerSideProps` | `createResource(source, fetcher)` hitting FastAPI via `/api` |
| `className` / `htmlFor` | Native HTML `class` and `for` |
| `next-mdx-remote` | `marked` (GFM) + `shiki`/`highlight.js` + `sanitize.ts` (`setHTML` / `DOMPurify`) |

## Workflow

1. **Inspect API Contract**: Verify FastAPI response shapes in `backend/app/schemas/` and `backend/app/routers/` before typing `frontend/src/types/api.ts`.
2. **Preserve Reactivity**: Keep signal reads inside JSX expressions, `createMemo`, or `createEffect`.
3. **Sanitize Untrusted HTML**: Never assign raw Markdown HTML directly to `innerHTML`; always route through `safeSetHTML()` in `frontend/src/lib/sanitize.ts`.
4. **Verify**: Run `./.agents/skills/verify_frontend.sh` after changes to confirm TypeScript strictness and Vite production build succeed.
