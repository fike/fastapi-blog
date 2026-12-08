# Project Instructions for AI Agents

This file provides instructions and context for AI coding agents working on this project.

For complete agent framework, subagents, skills, and workflow protocols, see **[AGENTS.md](AGENTS.md)**.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:6cd5cc61 -->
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
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

## Build & Test

```bash
# Start development environment
make dev-up

# Run backend tests with coverage
make test-app

# Run pre-commit hooks (ruff, black, uirapia-scan)
make pre-commit

# Run Uirapia AppSec scan (SAST, Secrets, Reachable SCA, IaC/MCP)
make sast

# Generate Alembic migration
make migrate
```

## Architecture Overview

- **Backend**: FastAPI + SQLAlchemy 2.0 + Pydantic v2 + PostgreSQL
- **Frontend**: SolidJS + Vite + `@solidjs/router` + TypeScript + Modern CSS (Design Tokens)
- **Infrastructure**: Docker Compose, GitHub Actions, OpenTelemetry
- **Security / AppSec**: Uirapia (`SAST`, `Secrets`, `Reachable SCA`, `IaC`/`MCP`, `SARIF`, `OpenVEX`, `MCP`, `LSP`)
- **Observability**: Jaeger, Zipkin, Prometheus via OTLP collector

## Conventions & Patterns

- Use `async/await` for database operations
- Keep business logic in `services/`, not in `routers/`
- Every Model change needs corresponding Schema + Alembic migration
- Follow `DESIGN.md`, `PRODUCT.md`, and Modern Web Guidance for frontend UI and CSS tokens
- Follow idiomatic SolidJS reactivity (never destructure props; use `<Show>`/`<For>` and `createResource`)
- Verify frontend changes with `./.agents/skills/verify_frontend.sh`
- Run `make pre-commit` before committing
- Invoke specialized subagents from `.agents/subagents/` for complex tasks
- Use skills from `.agents/skills/` for project-specific automation
