---
name: touch-target-expansion
description: "Expand interactive hit areas to Apple HIG 44×44px / Material 48×48px minimums without bloating visual icon size using ::after pseudo-element hit slop plus automated codebase scanning. Includes an executable Node.js script (scripts/audit-and-generate.mjs) for deterministic computation/generation. Triggers: touch target expansion, hit slop, 44pt minimum tap target, small icons hard to tap, 触控热区扩展, 点击热区扩大, 图标看得到点不中."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "415"
  chapter: "interaction"
  capability: "auditor-and-css-generator"
  demo: "https://spelltip.com/en/spell/touch-target-expansion"
  repository: "https://github.com/SpellTip/skills"
---

# Touch Target Expansion (触控热区扩展 / タップ領域拡張)

Tiny × icon looks crisp at 16px yet never misses a thumb tap? The trick is Touch Target Expansion.

> **Capability**: Scans TSX/CSS codebases for undersized icon buttons (< 44px) and generates zero-layout-shift ::after hit-slop CSS and React Native hitSlop helpers.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/touch-target-expansion](https://spelltip.com/en/spell/touch-target-expansion)

## When to Use This Skill

- Small 16px–24px close icons, checkboxes, or toolbar glyphs are hard to tap on mobile or require frustrating precision.
- Auditing a UI codebase for WCAG 2.5.8 / Apple HIG 44×44px touch target violations.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/audit-and-generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/audit-and-generate.mjs --visual-size 20 --min-target 44
node scripts/audit-and-generate.mjs --scan ./src
node scripts/audit-and-generate.mjs --visual-size 24 --min-target 48 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Decouple visual ink bounds from hit-testing bounds: keep the icon crisp at `16–24px` while expanding an invisible `::after` pseudo-element to at least `44×44px` (`48×48px` on Android/Material).
2. Use `position: relative` on the trigger and negative inset `-(minTarget - visualSize) / 2` on `::after` so surrounding flex/grid layout never shifts by a single pixel.
3. Ensure expanded hit areas of adjacent controls do not overlap silently; maintain at least `8px` visual separation or clip hit-slop cleanly.

## Common Pitfalls to Avoid

- Adding `padding: 12px` directly to an icon button inflates layout dimensions and pushes sibling toolbar items apart.
- Setting `overflow: hidden` on a tight parent container clips the expanded `::after` hit area.

## Verification Checklist

- [ ] Inspect button hit area in DevTools (`::after` box): measures `>= 44×44px` while visual icon remains unchanged.
- [ ] Tap 6px outside the visible icon edge on a touch screen: click registers cleanly.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/touch-target-expansion
