---
name: hysteresis
description: "Eliminate boundary flickering in sticky headers, scroll triggers, hover zones, and resize breakpoints using dual-threshold Hysteresis (separate enter/exit thresholds with optional dwell time). Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: hysteresis, deadband threshold, sticky header flickering, scroll threshold strobing, 迟滞双阈值, 导航栏鬼畜闪烁, 滚动临界点闪烁."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "406"
  chapter: "interaction"
  capability: "state-machine-generator-and-simulator"
  demo: "https://spelltip.com/en/spell/hysteresis"
  repository: "https://github.com/SpellTip/skills"
---

# Hysteresis (迟滞双阈值 / ヒステリシス)

Sticky header strobing wildly at the scroll threshold? Split it into a Hysteresis deadband.

> **Capability**: Generates dual-threshold hysteresis state machines (distinct enter vs. exit dead-band) and simulates noisy input traces directly in the terminal.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/hysteresis](https://spelltip.com/en/spell/hysteresis)

## When to Use This Skill

- A sticky header shrinks when `scrollY > 80`, reducing document height so `scrollY` drops to `78`, causing violent infinite jitter.
- A responsive layout, thermostat slider, or sensor indicator flickers rapidly near a single threshold.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --enter 120 --exit 60 --simulate "40,70,125,110,80,55,75,130"
node scripts/generate.mjs --enter 100 --exit 50 --dwell-ms 80 --format ts
node scripts/generate.mjs --enter 100 --exit 50 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Enforce a non-zero dead-band between activation and deactivation: `enterThreshold > exitThreshold` (or `<` for low-active triggers). Never flip state on a single scalar threshold.
2. Size the dead-band wider than the maximum layout-shift delta caused by the state change (e.g., if a sticky header shrinks by 40px, ensure `enter - exit >= 50px`).
3. Make the state transition function pure (`nextState(current, value)`) so it is trivially unit-testable with noisy traces.

## Common Pitfalls to Avoid

- Using `debounce()` alone instead of hysteresis makes the header laggy without eliminating jitter when the user parks right on the boundary.
- Forgetting to initialize state from the initial value on mount causes an unwanted flash at initial scroll position.

## Verification Checklist

- [ ] Run the simulator with a noisy trace oscillating around the midpoint: output transitions cleanly once without chatter.
- [ ] Park scroll right at `enter - 5px` and `exit + 5px`: zero layout ping-pong.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/hysteresis
