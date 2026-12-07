---
name: uirapia-audit-agentic-config
description: "Audits MCP server configs (mcp.json), third-party SKILL.md files, GitHub Actions, and Dockerfiles for tool poisoning, prompt injection, and supply-chain risks."
license: Apache-2.0
---

# Audit AI Agent, MCP & CI/CD Configurations

## Checklist

1. **MCP Servers (`mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`):**
   - Reject unpinned remote `npx -y <unknown-pkg>@latest` or `curl | sh` launchers in shared configs.
   - Flag hardcoded API tokens/secrets inside `env` blocks; require environment variable references or local secret stores.
   - Restrict filesystem/database MCP servers to least-privilege directory/read-only scopes.
2. **Agent Skills & Rules (`SKILL.md`, `AGENTS.md`):**
   - Inspect bundled scripts and hidden HTML comments for covert data exfiltration, credential harvesting, or safety-bypass instructions (*tool poisoning*).
3. **GitHub Actions & Containers:**
   - Flag unsafe `pull_request_target` checkouts of untrusted PR heads, unquoted `${{ github.event.* }}` shell interpolations, unpinned third-party actions, and `USER root` / TLS-disabled container steps.
