---
name: optimistic-ui
description: "Make likes, bookmarks, toggles, and list edits respond in 0ms while guaranteeing atomic snapshot rollback and out-of-order response protection on network failure. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: button feels laggy, instant like toggle, zero perceived latency, optimistic update, 乐观更新, 点击卡顿, 点赞延迟."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "031"
  chapter: "interaction"
  capability: "state-mutation-scaffold"
  demo: "https://spelltip.com/en/spell/optimistic-ui"
  repository: "https://github.com/SpellTip/skills"
---

# Optimistic UI (乐观更新 / 楽観的UI)

How Linear and X make likes feel instant on slow Wi-Fi—update in 0ms, roll back only on error: Optimistic UI.

> **Capability**: Generates race-safe optimistic mutation controllers with snapshot rollback, monotonic sequence guards, and failure recovery notifications.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/optimistic-ui](https://spelltip.com/en/spell/optimistic-ui)

## When to Use This Skill

- Clicking a like, bookmark, checkbox, or drag-reorder waits 400ms+ behind a spinner before reflecting the user’s action.
- Rapid double-toggles cause stale API responses to overwrite newer user intent.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --framework react --mode toggle
node scripts/generate.mjs --framework tanstack-query --mode list-add
node scripts/generate.mjs --framework vanilla --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Apply the predicted UI state synchronously on interaction (`0ms` perceived latency), capturing a clean immutable pre-mutation snapshot.
2. Guard concurrent requests with a monotonic mutation counter or per-entity queue so an older response arriving late NEVER overwrites a newer local state.
3. On server rejection, restore the exact snapshot and surface an explicit non-blocking error toast with a Retry action.

## Common Pitfalls to Avoid

- Using optimistic UI on irreversible financial/payment settlements where false-positive confirmation misleads the user.
- Rolling back unconditionally to an older snapshot when two mutations overlapped (use sequence IDs or serialized queues).

## Verification Checklist

- [ ] Throttle network to Offline in DevTools and toggle twice: UI responds instantaneously, then cleanly reverts with an error notice on failure.
- [ ] Trigger two rapid mutations where request #1 resolves after request #2: final UI reflects request #2.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/optimistic-ui
