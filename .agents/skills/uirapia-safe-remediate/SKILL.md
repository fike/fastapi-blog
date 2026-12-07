---
name: uirapia-safe-remediate
description: "Applies minimal, context-preserving security fixes for Uirapia findings and proves remediation via re-scanning and project tests."
license: Apache-2.0
---

# Safe Vulnerability Remediation Loop

## Steps

1. Read the reported finding's `cwe`, `file:line`, and surrounding function/module context—never patch blindly from a single snippet line.
2. Prefer structural, idiomatic mitigations:
   - **CWE-89 (SQLi):** Parameterized queries / prepared statements.
   - **CWE-78 (Command Injection):** Argument arrays without shell invocation (`sh -c`).
   - **CWE-22 (Path Traversal):** Canonicalize and enforce prefix containment within an allowed root directory.
   - **CWE-798 (Hardcoded Secrets):** Load from environment/secret manager and rotate exposed credentials.
3. Run the project's existing test suite to ensure zero functional regressions.
4. Re-run `uirapia scan` on the affected paths to prove the finding is eliminated and no new findings were introduced.
