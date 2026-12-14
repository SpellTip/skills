---
name: undo-over-confirm
description: "Replace reflexive \"Are you sure?\" confirmation dialogs with instantaneous reversible deletion + timed Undo toast + deferred commit and safe page-unload flush. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: undo over confirm, undo toast instead of modal, are you sure dialog annoying, instant delete with undo, 撤销优于确认, 去掉删除确认弹窗, 直接删除加撤销提示."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "341"
  chapter: "interaction"
  capability: "auditor-and-controller-generator"
  demo: "https://spelltip.com/en/spell/undo-over-confirm"
  repository: "https://github.com/SpellTip/skills"
---

# Undo over Confirm (撤销优于确认 / 確認より元に戻す)

Stop asking “Are you sure?” on every delete—Gmail and Linear remove it in 0ms with an Undo toast: Undo over Confirm.

> **Capability**: Scans codebases for blocking window.confirm() interruptions and generates a deferred-commit Undo queue with Cmd/Ctrl+Z and beforeunload flush.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/undo-over-confirm](https://spelltip.com/en/spell/undo-over-confirm)

## When to Use This Skill

- Routine reversible actions (archive, remove item, clear filter, delete note) interrupt flow with a modal `window.confirm()`.
- Auditing a codebase for jarring confirmation dialogs that should be reversible Undo flows.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --window-ms 5000 --format ts
node scripts/generate.mjs --scan ./src
node scripts/generate.mjs --window-ms 6000 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Remove the item immediately from view, hold its snapshot in memory for `windowMs` (`4000–7000ms`), and only fire the irreversible network commit when the timer expires.
2. Bind `Cmd/Ctrl+Z` AND an explicit accessible Undo button inside a polite status toast; clicking Undo cancels the timer and restores the item to its exact original index.
3. Flush any pending deferred commits cleanly on `pagehide` / `visibilitychange` (via `navigator.sendBeacon` or `fetch(..., { keepalive: true })`) so closing the tab does not silently resurrect deleted items.

## Common Pitfalls to Avoid

- Replacing confirmation on truly irreversible high-blast-radius actions (deleting an entire production DB or billing account) — keep typed confirmation for catastrophic actions.
- Forgetting to pause the undo countdown when the user hovers or focuses the Undo toast.

## Verification Checklist

- [ ] Delete an item, click Undo within 5s: item returns to its exact original index and ZERO DELETE request is sent.
- [ ] Delete an item and wait 5s (or close the tab): commit fires cleanly once.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/undo-over-confirm
