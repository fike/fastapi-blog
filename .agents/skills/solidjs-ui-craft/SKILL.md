---
name: solidjs-ui-craft
description: "Applies editorial design standards (DESIGN.md, Impeccable craft floor) and Modern Web Guidance patterns to the SolidJS frontend."
license: Apache-2.0
---

# Skill: SolidJS Editorial UI Craft

Use this skill when designing, polishing, or auditing any view or component in `frontend/`.

## Design & Platform Standards

1. **Read Context First**: Always align with `PRODUCT.md` and `DESIGN.md` before modifying tokens or layouts.
2. **Run Modern Web Guidance**: Query `bunx -y modern-web-guidance@latest search "<pattern>"` before implementing interactive HTML/CSS/DOM features (forms, dark mode, scroll animations, sanitization, dialogs).
3. **Color & Theming**:
   - Declare `color-scheme: light dark` on `:root` and map `<meta name="color-scheme">` overrides via `:root:has(> head > meta[name="color-scheme"][content="dark"])`.
   - Use CSS `light-dark()` tokens in `frontend/src/styles/tokens.css`.
   - Maintain WCAG AA contrast (≥4.5:1 body, ≥3:1 large text & UI controls) in both schemes.
4. **Typography & Editorial Measure**:
   - Prose measure `65–72ch`, balanced headings (`text-wrap: balance`), more space above headings than below.
   - `font-variant-numeric: tabular-nums` on dates, counts, and pagination.
   - No kickers/eyebrows above headings; no decorative gradients or boxed card clutter.
5. **Accessible Forms**:
   - Place labels and format hints **above** inputs.
   - Use native HTML5 constraints + `:user-invalid` / `:user-valid` + synced `aria-invalid` and `aria-describedby`.
6. **Verify Before Shipping**:
   - Run `impeccable detect --json --changed` (when available) and `./.agents/skills/verify_frontend.sh`.
