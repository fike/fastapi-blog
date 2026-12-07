---
name: uirapia-scan-guard
description: "Scans modified or staged files with Uirapia before commits or pull requests to block leaked secrets and newly introduced vulnerabilities."
license: Apache-2.0
---

# Uirapia Incremental Scan Guard

Activate this skill after completing code edits and before creating commits or pull requests.

## Steps

1. Run an incremental scan over changed files (`uirapia scan --diff` or the `uirapia` MCP tool).
2. If exit code is `0`, proceed with commit/PR creation.
3. If exit code is `1` (blocking security findings):
   - Never add blind inline suppressions without explicit user approval.
   - Activate `uirapia-safe-remediate` to fix newly introduced flaws, then re-run the scan until clean.
4. If exit code is `2` or `3` (configuration or engine error), surface the diagnostic message from `stderr` immediately instead of ignoring the failure.
