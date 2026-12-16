---
name: odometer-roll
description: "Generate directional Odometer Roll numeric counters with tabular-nums locking, forward 9->0 carry wrapping, right-to-left stagger, aria-live accessibility, and prefers-reduced-motion fallback. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: odometer roll, rolling number counter, numberflow animation, animated digit reel, 里程表滚数, 数字滚动动效, 滚筒数字翻牌."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "309"
  chapter: "interaction"
  capability: "odometer-carry-component-generator"
  demo: "https://spelltip.com/en/spell/odometer-roll"
  repository: "https://github.com/SpellTip/skills"
---

# Odometer Roll (里程表滚数 / オドメーターロール)

Roll each changed digit vertically inside fixed-width tabular drums so increments, decrements, and 999 → 1,000 carries read in a glance.

> **Capability**: Computes directional per-column carry/borrow step plans (wrapping 9->0 forward without rewinding) and emits accessible tabular-nums Odometer Roll components in React, CSS, and TypeScript.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/odometer-roll](https://spelltip.com/en/spell/odometer-roll)

## When to Use This Skill

- Numeric counters flash abruptly on update without indicating whether values increased or decreased, or naive 0-9 CSS strips rewind backward across 9->0 carries.
- User asks for "odometer roll", "NumberFlow counter", "rolling digit animation", or "mechanical counter carry animation".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --from 999 --to 1000 --digits 6 --format react
node scripts/generate.mjs --from 1000 --to 999 --format ts --json
node scripts/generate.mjs --format css
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Lock column geometry with `font-variant-numeric: tabular-nums` and `height: 1lh; overflow: hidden` so commas and units exhibit `0px` horizontal jitter.
2. Compute signed modular wrap steps (`+((newD - oldD + 10) % 10)` on increment, `-((oldD - newD + 10) % 10)` on decrement) so `9 → 0` rolls forward `+1` and `0 → 9` rolls backward `-1` without rewinding nine digits.
3. Animate only changed digit columns with subtle right-to-left carry stagger (`30–40ms`).
4. Mark decorative digit strips `aria-hidden="true"`, expose a single plain formatted readout via `aria-live="polite"`, and snap immediately under `prefers-reduced-motion: reduce`.

## Common Pitfalls to Avoid

- Mapping digit `d` directly to `translateY(-d * 10%)` on a static `0–9` list causes `9 → 0` to rewind violently downward through `8..1`.
- Leaving ten `<span>0</span>..<span>9</span>` elements exposed to screen readers causes assistive technology to announce every digit on the strip instead of the real number.

## Verification Checklist

- [ ] Verify `--from 999 --to 1000 --json` reports `direction: 1`, `rolledColumns: 4`, and `signedSteps: +1` for every changed column (zero `-9` rewinds).

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/odometer-roll
