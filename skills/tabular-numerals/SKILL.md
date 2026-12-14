---
name: tabular-numerals
description: "Eliminate horizontal jitter in counters, prices, timestamps, and financial tables using OpenType tabular numerals (font-variant-numeric: tabular-nums) plus automated codebase scanning. Includes an executable Node.js script (scripts/audit-and-generate.mjs) for deterministic computation/generation. Triggers: tabular numerals, tabular-nums, jittering timer numbers, price ticker shaking horizontally, 等宽数字, 倒计时左右抽搐, 价格跳动抖动."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "236"
  chapter: "visual"
  capability: "auditor-and-generator"
  demo: "https://spelltip.com/en/spell/tabular-numerals"
  repository: "https://github.com/SpellTip/skills"
---

# Tabular Numerals (等宽数字 / 等幅数字)

Timers and prices jittering sideways on every tick? One spell—tabular-nums—locks them solid.

> **Capability**: Scans CSS/TSX codebases for live counters, prices, timers, and KPI tables missing tabular-nums, and generates cross-browser CSS/Tailwind utilities.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/tabular-numerals](https://spelltip.com/en/spell/tabular-numerals)

## When to Use This Skill

- Numbers jitter horizontally every tick in timers, countdowns, progress percentages, live metrics, or stock tickers.
- Decimal points and digits fail to align vertically across rows in pricing or analytics tables.
- Auditing a frontend repository to find numeric UI elements missing `tabular-nums`.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/audit-and-generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/audit-and-generate.mjs --scan ./src
node scripts/audit-and-generate.mjs --format css
node scripts/audit-and-generate.mjs --format tailwind --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Apply `font-variant-numeric: tabular-nums;` (with `font-feature-settings: "tnum" 1;` fallback) to every live-updating number, timer, KPI card, and data table numeric column.
2. Right-align numeric table columns (`text-align: right`) alongside `tabular-nums` so decimal points align cleanly.
3. Verify the active typeface actually ships an OpenType `tnum` table; otherwise pair a tabular-capable fallback font.

## Common Pitfalls to Avoid

- Applying `font-family: monospace` globally just to fix jitter changes letterforms and ruins brand typography — prefer `tabular-nums` on your sans/serif font first.
- Using `font-feature-settings: "tnum"` alone can accidentally override other OpenType features like `liga` or `cv01`; prefer the high-level `font-variant-numeric: tabular-nums` property.

## Verification Checklist

- [ ] Cycle a counter through `111.11` -> `888.88` -> `000.00`: element width stays pixel-identical (`getBoundingClientRect().width` delta = `0px`).
- [ ] Check multi-row numeric tables: ones, tens, and decimals line up vertically.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/tabular-numerals
