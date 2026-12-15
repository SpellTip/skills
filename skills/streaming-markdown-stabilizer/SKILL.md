---
name: streaming-markdown-stabilizer
description: "Eliminate raw ** / ``` syntax flicker and code-block layout jumps during LLM streaming by splitting memoized blocks and auto-closing open delimiters. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: streaming markdown flicker, llm markdown parser unclosed code block, ai chat markdown layout shift, stabilize streaming markdown react, 流式 Markdown 闪烁, AI 回复星号裸露, 代码块流式抖动."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "344"
  chapter: "interaction"
  capability: "streaming-markdown-utility-generator"
  demo: "https://spelltip.com/en/spell/streaming-markdown-stabilizer"
  repository: "https://github.com/SpellTip/skills"
---

# Streaming Markdown Stabilizer (流式 Markdown 稳态渲染 / ストリーミングMarkdown安定化)

LLM replies flashing broken **asterisks and jumping code fences mid-stream? Add a Streaming Markdown Stabilizer.

> **Capability**: Generates a zero-dependency Streaming Markdown Stabilizer that virtually closes dangling ** / ` / ``` tokens and splits memoizable blocks.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/streaming-markdown-stabilizer](https://spelltip.com/en/spell/streaming-markdown-stabilizer)

## When to Use This Skill

- Streaming LLM Markdown flashes literal asterisks, broken inline code, or jumps height when code fences close.
- User asks for "streaming markdown flicker", "unclosed markdown code block", or "LLM markdown renderer".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --sample "Use **damping and `exp(-dt)"
node scripts/generate.mjs --format ts
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Split settled blocks on `\n\n` outside fenced blocks so finished paragraphs are memoized and never re-parsed.
2. Virtually append closing delimiters (`**`, `` ` ``, ```` ``` ````) to the single active tail block before AST parsing.
3. Mount code-block shells with fixed header height on the opening fence so closing the fence causes `CLS = 0.00`.

## Common Pitfalls to Avoid

- Mutating or re-parsing the entire conversation Markdown string on every token causes O(N²) CPU spikes and flicker.

## Verification Checklist

- [ ] Stream a response with bold, inline code, and fenced code blocks: confirm zero raw punctuation leaks and zero height jumps.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/streaming-markdown-stabilizer
