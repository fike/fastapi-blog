# Agents

This file and the `.agents/` directory define the operational framework for AI agents interacting with the **fastapi-blog** project.

## Framework Structure

- **`.agents/skills/`**: Project-specific automation skills with executable scripts.
- **`.agents/skills-packages/`**: Agent Skills Open Standard packages (distributable).
- **`.agents/subagents/`**: Specialized agent personas with restricted tool access.

## Project Blueprint

### Backend (Python/FastAPI)
- **Stack**: Python 3.13, Poetry, SQLAlchemy 2.0, Alembic, Pydantic v2.
- **Key Files**: `backend/app/main.py`, `backend/pyproject.toml`.
- **Models**: `backend/app/models/` — SQLAlchemy entities.
- **Schemas**: `backend/app/schemas/` — Pydantic DTOs.
- **Services**: `backend/app/services/` — Business logic.
- **Routers**: `backend/app/routers/` — API endpoints.

### Frontend (SolidJS/Vite)
- **Stack**: SolidJS, Vite, `@solidjs/router`, TypeScript, Modern CSS (Design Tokens in `DESIGN.md`).
- **Key Files**: `frontend/src/App.tsx`, `frontend/src/index.tsx`, `frontend/vite.config.ts`, `frontend/package.json`.
- **Pages**: `frontend/src/pages/` — Route views (`HomePage.tsx`, `PostPage.tsx`, `LoginPage.tsx`, `ProfilePage.tsx`).
- **Components**: `frontend/src/components/` — Reusable SolidJS UI components.
- **Styles**: `frontend/src/styles/` — Design tokens (`tokens.css`), base, components, and editorial prose.

### Infrastructure & Observability
- **Containerization**: Docker & Docker Compose (`deployments/`).
- **Telemetry**: OpenTelemetry (OTLP), Jaeger, Zipkin, Prometheus.
- **Security / AppSec**: Uirapia (`uirapia.toml`, `.uirapia-baseline.json`, `.mcp.json`, `.agents/mcp_config.json`, GitHub Code Scanning SARIF).
- **CI/CD**: GitHub Actions (`.github/workflows/`).

## Agent Guidelines

1. **Empirical Research**: Before any implementation, use `grep` and `read_file` to confirm current logic. Do not rely solely on memory.
2. **Atomic Changes**: Keep PRs and commits focused. One feature or fix per cycle.
3. **Validation Mandatory**: Every code change must be followed by a verification step (tests, linters, or manual verification script).
4. **Dependency Management**: Use Docker environments to run `poetry lock` or `yarn install` if local tools are missing.
5. **Read-Only Subagents**: Subagents analyze and validate but do not write code. The main agent handles all code modifications.
6. **Verify Before Infer**: Always verify facts, states, and statuses before making conclusions. Never infer or assume - check the actual data first.

## Skills

### `.agents/skills/` (Executable Scripts)
- **`migration-validator`** — Validates Alembic migration integrity (`check_migrations.sh`).
- **`telemetry-tester`** — Verifies OTLP exporter connectivity (`test_telemetry.sh`).
- **`dependencies-sync`** — Synchronizes Poetry and Yarn lockfiles (`sync_deps.sh`).
- **`api-tester`** — Validates API endpoint responses (`test_api.sh`).
- **`solidjs-migration`** — React/Next.js → SolidJS + Vite + TypeScript migration playbook.
- **`solidjs-ui-craft`** — Editorial UI craft combining `DESIGN.md`, Impeccable, and Modern Web Guidance.
- **`solidjs-verify`** — Runs TypeScript typecheck, Vite build, and SolidJS/security checks (`verify_frontend.sh`).
- **`security-scan`** — Runs Uirapia AppSec scan, pre-commit hooks, and tests (`scan_security.sh`).
- **`uirapia-scan-guard`** — Incremental pre-commit / pre-PR security gate (`uirapia scan --diff`).
- **`uirapia-smart-triage`** — Risk-based vulnerability triage with AST reachability, EPSS, KEV, and OpenVEX.
- **`uirapia-safe-remediate`** — Minimal structural remediation loop verified by Uirapia re-scan.
- **`uirapia-audit-agentic-config`** — Audits `mcp.json`, `SKILL.md`, `AGENTS.md`, GitHub Actions, and Dockerfiles.

### `.agents/skills-packages/` (Open Standard)
- **`clean-code-refactorer`** — Refactoring with SOLID/DRY principles.
- **`xp-copilot`** — TDD and Extreme Programming workflow.

## Subagents

Invoke specialized agents for complex investigations. All subagents have **restricted tool access** (read-only + specific commands):

- **`backend-architect`** — FastAPI architecture, SQLAlchemy models, Alembic migrations.
- **`frontend-specialist`** — SolidJS components, editorial typography, modern CSS tokens, accessibility.
- **`solidjs-architect`** — Fine-grained reactivity, `@solidjs/router`, TypeScript contracts, Vite SPA architecture.
- **`devops-infra`** — Docker, Docker Compose, CI/CD pipelines, Makefile automation.
- **`observability-expert`** — OpenTelemetry, Jaeger, Zipkin, Prometheus.
- **`fullstack-integrator`** — Cross-cutting changes spanning backend and frontend.
- **`uirapia-appsec-reviewer`** — Read-only AppSec code/diff/IaC/MCP reviewer powered by Uirapia.

## Verification Commands

```bash
make sast          # Run Uirapia AppSec scan (SAST, Secrets, Reachable SCA, IaC/MCP)
make sast-diff     # Run incremental Uirapia scan against origin/main
make pre-commit    # Run ruff, black, uirapia-scan, and pre-commit hooks on backend
make test-app      # Run pytest with coverage in Docker test environment
```

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:970c3bf2 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   bd dolt push
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep persistent project memory in Beads via `bd remember`; do not create ad hoc memory files.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->
