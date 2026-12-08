---
name: solidjs-verify
description: "Runs TypeScript typechecking, Vite production build, and SolidJS/security sanity checks on the frontend."
license: Apache-2.0
---

# Skill: SolidJS Frontend Verifier

Validates that the SolidJS + Vite + TypeScript frontend compiles cleanly with zero type errors, builds for production, and contains no legacy React/Next.js leftovers or unsafe `innerHTML` assignments.

## Usage

```bash
./.agents/skills/verify_frontend.sh
```

## Checks Performed

1. TypeScript strict check (`tsc --noEmit`).
2. Vite production bundle build (`vite build`).
3. Static check for accidental React/Next.js imports or raw `innerHTML =` outside `sanitize.ts`.
