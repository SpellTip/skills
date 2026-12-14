---
name: unidirectional-data-flow
description: "Eliminate state ping-pong, stale mirrors, and cascading useEffect loops by auditing bidirectional sync anti-patterns and scaffolding strict Unidirectional Data Flow (Action -> Reducer -> Derived Selector -> View). Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: unidirectional data flow, one-way data flow, two-way binding feedback loop, slider fighting input, 单向数据流, 双向绑定互搏, 滑块和输入框打架."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "702"
  chapter: "architecture"
  capability: "auditor-and-scaffold-generator"
  demo: "https://spelltip.com/en/spell/unidirectional-data-flow"
  repository: "https://github.com/SpellTip/skills"
---

# Unidirectional Data Flow (单向数据流 / 単方向データフロー)

Linked slider and number box fighting each other in a loop? Tell AI to use Unidirectional Data Flow.

> **Capability**: Audits React/TS codebases for bidirectional useEffect state-sync loops and scaffolds strict Action -> Pure Reducer -> Derived Selectors modules.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/unidirectional-data-flow](https://spelltip.com/en/spell/unidirectional-data-flow)

## When to Use This Skill

- Components synchronize derived state with `useEffect(() => setDerived(...), [source])`, causing double renders, stale flashes, or infinite loops.
- User asks to "untangle messy React state", "fix state sync bugs", or implement "Flux / unidirectional data flow".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --scan ./src
node scripts/generate.mjs --entity Cart --framework react
node scripts/generate.mjs --entity FilterBoard --framework vanilla --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Every state transition enters through an explicit discriminated `Action` and a pure deterministic `reducer(state, action) -> nextState`.
2. Compute derived values synchronously via pure selectors (or `useMemo`), NEVER by copying props/state into another `useState` inside `useEffect`.
3. Keep side effects (network, storage, timers) at the boundary dispatching result actions back into the single flow.

## Common Pitfalls to Avoid

- Duplicating a value from props into local state and syncing it back up creates circular update cycles.
- Mutating arrays or nested objects in place inside a reducer silently breaks shallow change detection.

## Verification Checklist

- [ ] Zero `useEffect` calls exist solely to mirror one piece of state into another.
- [ ] Replaying any recorded action array into `reducer` reproduces the exact UI state deterministically.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/unidirectional-data-flow
