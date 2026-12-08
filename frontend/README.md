# ABlogsys Frontend (SolidJS + Vite)

Editorial technical blog frontend built with **SolidJS**, **Vite**, **`@solidjs/router`**, **TypeScript**, and tokenized modern CSS (`DESIGN.md`).

## Development

```bash
bun install
bun run dev
```

Vite serves the app on `http://localhost:3000` and proxies `/api/*` requests to `BACKEND_URI` (defaults to `http://localhost:8000`, or `http://backend:8000` in Docker Compose).

## Verification

```bash
bun run typecheck
bun run build
```

Or run the project verification skill from the repo root:

```bash
./.agents/skills/verify_frontend.sh
```
