---
name: safe-triangle-submenu
description: "Prevent cascading dropdown submenus from closing accidentally on diagonal mouse movement using a dynamic Safe Triangle grace corridor and point-in-triangle geometry. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: safe triangle submenu, amazon menu aim, diagonal mouse submenu closes, flyout menu polygon bridge, 二级菜单斜着走就关, 去点子项被邻项抢走, 安全三角子菜单."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "313"
  chapter: "interaction"
  capability: "geometry-solver-and-hook-generator"
  demo: "https://spelltip.com/en/spell/safe-triangle-submenu"
  repository: "https://github.com/SpellTip/skills"
---

# Safe Triangle Submenu (安全三角子菜单 / 安全三角サブメニュー)

Ever wondered why Amazon’s submenu never closes when you move diagonally? That invisible shield is a Safe Triangle.

> **Capability**: Generates point-in-triangle cross-product submenu grace corridors (with live coordinate tester) so diagonal cursor travel never closes nested menus.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/safe-triangle-submenu](https://spelltip.com/en/spell/safe-triangle-submenu)

## When to Use This Skill

- Moving the mouse diagonally from a parent menu item into its nested submenu crosses an adjacent sibling item and collapses the menu.
- User asks to "fix frustrating hover dropdowns", "Amazon menu aim", or "safe triangle submenu".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --side right --grace-ms 220 --format ts
node scripts/generate.mjs --side right --test-point 180,115 --json
node scripts/generate.mjs --side bottom --format react
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Construct the triangle dynamically from the pointer origin `(px, py)` at row hover to the two leading corners of the open submenu panel (with `±tolerancePx` padding).
2. While the pointer remains inside the triangle AND moves toward the submenu, suppress sibling-row activation; cancel immediately if the pointer stalls longer than `graceMs` (`180–300ms`) or exits the triangle.
3. Keep keyboard navigation (`ArrowDown`/`ArrowRight`/`Escape`) completely unaffected by the pointer grace corridor.

## Common Pitfalls to Avoid

- Using a naive fixed `setTimeout(300ms)` delay on every row makes vertical menu scanning feel sluggish — only defer when the pointer is inside the safe triangle.
- Forgetting RTL or left-opening flipped submenus breaks triangle vertex selection.

## Verification Checklist

- [ ] Move diagonally across 3 sibling rows toward the bottom corner of the open submenu: submenu stays open without flicker.
- [ ] Move straight vertically down the parent list: sibling rows switch immediately with zero lag.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/safe-triangle-submenu
