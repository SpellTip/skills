---
name: stick-to-bottom-scroll
description: "Keep streaming AI chat transcripts pinned to the bottom only while anchored, yielding control in 0ms the instant the user scrolls upward. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: stick to bottom scroll, ai chat auto scroll, streaming chat scroll hijack, stop auto scroll when user scrolls up, 智能贴底滚动, AI 聊天自动滚底, 流式输出抢滚动条."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "343"
  chapter: "interaction"
  capability: "react-scroll-hook-generator"
  demo: "https://spelltip.com/en/spell/stick-to-bottom-scroll"
  repository: "https://github.com/SpellTip/skills"
---

# Stick-to-Bottom Scroll (智能贴底滚动 / スマート最下部追従スクロール)

AI chat streaming yanking you back down whenever you scroll up to read? Enforce Stick-to-Bottom Scroll.

> **Capability**: Generates a zero-hijack Stick-to-Bottom Scroll hook with ResizeObserver tracking, programmatic-scroll guard, and Jump-to-Latest state.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/stick-to-bottom-scroll](https://spelltip.com/en/spell/stick-to-bottom-scroll)

## When to Use This Skill

- Streaming LLM replies yank the viewport back to the bottom while the reader tries to scroll up.
- User asks for "ChatGPT auto scroll", "stick to bottom scroll", or "jump to latest button".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --threshold 24 --format react
node scripts/generate.mjs --threshold 32 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Compute `isNearBottom = (scrollHeight - scrollTop - clientHeight <= thresholdPx)` (`24px` default).
2. Guard programmatic `scrollTop` writes so content growth never causes false unpins while manual upward scrolls detach in `0ms`.
3. Observe inner content height via `ResizeObserver` so wrapping lines inside the active streaming bubble stay pinned.

## Common Pitfalls to Avoid

- Triggering `scrollIntoView({ behavior: "smooth" })` on every streamed token causes rubber-band lag and fights wheel events.

## Verification Checklist

- [ ] Scroll upward mid-stream: viewport remains stationary with 0 forced yanks and shows a Jump-to-Latest pill.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/stick-to-bottom-scroll
