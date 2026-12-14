---
name: bento-grid
description: "Build asymmetrical, scannable Bento Grid feature showcases and dashboards with mathematically concentric outer/inner border radii and responsive container-query collapse. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: messy dashboard, boring vertical list, visual hierarchy, scannable layout, 便当盒网格, 便当盒布局, 仪表盘太乱."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "023"
  chapter: "visual"
  capability: "layout-css-generator"
  demo: "https://spelltip.com/en/spell/bento-grid"
  repository: "https://github.com/SpellTip/skills"
---

# Bento Grid (便当盒网格 / ベントーグリッド)

Stop telling AI “make this dashboard cleaner”—Apple’s asymmetrical keynote grid is called a Bento Grid.

> **Capability**: Generates responsive, concentric-radius Bento Grid layouts with asymmetrical span hierarchy, container queries, and clean mobile collapse.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/bento-grid](https://spelltip.com/en/spell/bento-grid)

## When to Use This Skill

- A dashboard or landing-page feature section is stuck as an undifferentiated 3-equal-column card list with zero focal hierarchy.
- User asks for an "Apple keynote bento grid", "asymmetrical showcase grid", or "scannable metrics layout".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --cols 4 --gap 12 --outer-radius 24 --padding 10
node scripts/generate.mjs --layout editorial-3 --format html
node scripts/generate.mjs --cols 4 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Establish clear visual hierarchy with one dominant `2×2` hero tile (`grid-column: span 2; grid-row: span 2`) anchored beside supporting `2×1` and `1×1` tiles.
2. Enforce concentric radii between the outer tray and every bento tile: `R_tile = max(4px, R_outer - trayPadding)`.
3. Use `grid-auto-flow: dense` carefully and collapse cleanly via `@container` or media queries to 2 columns (tablet) and 1 column (mobile) with zero horizontal overflow.

## Common Pitfalls to Avoid

- Putting equal-weight walls of text inside every bento tile destroys scan-ability; limit each tile to 1 signal (headline + visual specimen or metric).
- Using unequal outer padding and inner gap creates ragged edges — keep `gap` and `padding` on the same 4px/8px rhythm.

## Verification Checklist

- [ ] Eye immediately lands on the hero tile first, then scans supporting tiles cleanly.
- [ ] Outer tray corners and inner tile corners share concentric curvature.
- [ ] No orphaned empty holes or clipped content at `375px`, `768px`, and `1280px` viewports.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/bento-grid
