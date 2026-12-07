# Skill: Security Scan

Runs the Uirapia AppSec engine (`SAST`, `Secrets`, `Reachable SCA`, `IaC`/`MCP`), pre-commit hooks, and project tests to ensure the codebase meets security standards.

## 📖 Description

This skill performs a full security audit of the codebase by running:
1. **Uirapia (`uirapia scan . --fail-on high`)**: Single-pass AST SAST, SIMD + entropy secret scanning, reachability-aware SCA (honoring `.uirapia-baseline.json`), and CI/Docker/MCP/Agent Markdown checks.
2. **Pre-commit hooks**: Trailing whitespace, YAML validation, large-file checks, `ruff`, `ruff-format`, and `uirapia-scan`.
3. **Security & test suite (`make test-app`)**: Executes pytest inside the Docker test environment (can be skipped locally with `--skip-tests`).

## 🛠 Usage

Agents should invoke this skill before committing any code changes or when security is a concern.

**Command**:
```bash
./.agents/skills/scan_security.sh
# Optional flags:
./.agents/skills/scan_security.sh --sync-advisories --skip-tests
```

## 🎯 Expected Outcome

- **Success**: Uirapia exits `0` (`0 >= high`), pre-commit hooks pass, and tests return green.
- **Failure**: Blocking security findings (`exit 1`), configuration errors (`exit 2`), or failing hooks/tests are reported.

## ⚠️ Requirements

- `uirapia` CLI installed in `PATH` (`cargo install uirapia` or GitHub Releases binary).
- Poetry configured in `backend/pyproject.toml`.
- Docker running when executing full tests (omit `--skip-tests`).
