---
name: concentric-border-radius
description: "Calculate mathematically concentric nested border radii (R_inner = R_outer - padding) and audit CSS/TSX components for pinched corner spacing. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: concentric border radius, nested rounded corners look off, outer radius equals inner plus padding, uneven card corner gap, 同心圆角, 嵌套卡片圆角别扭, 外圆角等于内圆角加边距."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "235"
  chapter: "visual"
  capability: "calculator-and-auditor"
  demo: "https://spelltip.com/en/spell/concentric-border-radius"
  repository: "https://github.com/SpellTip/skills"
---

# Concentric Border Radius (同心圆角 / 同心角丸)

Nested cards look subtly off? Tell AI to use Concentric Radius (outer = inner + padding).

> **Capability**: Computes multi-level concentric border-radius tokens (R_inner = max(0, R_outer - padding)) and scans stylesheets for mismatched nested radii.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/concentric-border-radius](https://spelltip.com/en/spell/concentric-border-radius)

## When to Use This Skill

- A card with rounded corners contains an inner image, button, badge, or inset panel whose corners look pinched or weirdly spaced.
- Designing a design-system spacing/radius scale across multi-level shells (modal -> card -> input -> pill).
- Auditing an existing UI codebase for hardcoded equal outer and inner `border-radius` values.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --outer 24 --padding 8 --levels 3
node scripts/generate.mjs --outer 20 --padding 6,6 --format tailwind
node scripts/generate.mjs --scan ./src
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Always enforce `R_inner = max(minRadius, R_outer - padding)` so inner and outer corner arcs share the exact same center of curvature.
2. Expose `--r-outer` and `--pad` as CSS custom properties and compute `--r-inner: max(0px, calc(var(--r-outer) - var(--pad)))` so responsive padding changes stay concentric automatically.
3. Never set `R_inner === R_outer` on padded nested containers — diagonal corner gaps expand by `(sqrt(2) - 1) * padding` and pinch visually.

## Common Pitfalls to Avoid

- Subtracting `padding` alone when the outer container also has a thick `border-width`: true concentric inner radius is `R_outer - borderWidth - padding`.
- Allowing `R_inner` to clamp to `0px` unintentionally on small pills when `padding >= R_outer`; verify visual intent or raise `R_outer`.

## Verification Checklist

- [ ] Measure perpendicular gap between outer and inner borders at 45° corner diagonal vs. flat sides: gaps are visually uniform.
- [ ] Check nested cards across mobile and desktop breakpoints when padding changes.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/concentric-border-radius
