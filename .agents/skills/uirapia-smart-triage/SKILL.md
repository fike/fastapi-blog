---
name: uirapia-smart-triage
description: "Prioritizes SAST and SCA vulnerability backlogs using AST reachability, EPSS probability, and CISA KEV status, recording decisions in OpenVEX."
license: Apache-2.0
---

# Risk-Based Vulnerability Triage (Reachability + EPSS + KEV)

## Prioritization Matrix

1. **Tier 1 — Immediate Blockers:** Reachable in production code **AND** (`CISA KEV == true` OR `EPSS >= 0.10` OR high-confidence SAST injection/auth bypass/live secret).
2. **Tier 2 — Scheduled Remediation:** Reachable in production code with `EPSS < 0.10`, or high-severity IaC/CI misconfigurations.
3. **Tier 3 — Noise / Not Affected:** Vulnerable dependency symbol is **unreachable** in the AST call/import graph, or restricted strictly to isolated test fixtures.

## Recording Triage Decisions

- Record verified `not_affected` (`vulnerable_code_not_in_execute_path`) or time-bounded `under_investigation` statuses in OpenVEX / `.uirapia-baseline.json` with a concrete technical justification and commit reference.
