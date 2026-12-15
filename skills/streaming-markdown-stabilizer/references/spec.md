# Streaming Markdown Stabilizer (流式 Markdown 稳态渲染) — Reference Specification

- **Canonical Slug**: `streaming-markdown-stabilizer`
- **Spell No.**: `#344`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 流式 Markdown 稳态渲染 · ストリーミングMarkdown安定化
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/streaming-markdown-stabilizer
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/streaming-markdown-stabilizer
- **Live Markdown API**: https://spelltip.com/api/spells/streaming-markdown-stabilizer.md

## Core Insight

LLM replies flashing broken **asterisks and jumping code fences mid-stream? Add a Streaming Markdown Stabilizer.

> 中文要点：AI 边吐字边闪现未闭合的 ** 星号和跳动的代码块围栏？用流式 Markdown 稳态补全渲染一招治好。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop our streaming LLM markdown renderer from flashing raw ** asterisks and jumping when code blocks open and close.
> 修复流式 Markdown 渲染器：别在 AI 打字时闪烁裸露的 ** 和 ``` 符号，代码块闭合时不要整页抖动。

### Canonical Prompt Spec (After)

```text
Implement a Streaming Markdown Stabilizer: split incoming LLM text into memoized completed blocks plus one active tail block, virtually close dangling inline markers (**, `, [text](url) and open ``` code fences before AST parsing so raw punctuation never flickers, mount the code-block shell immediately on opening fence for CLS = 0.00, and coalesce token flushes to animation frames.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Stream a response containing bold emphasis, inline code, and a fenced TypeScript snippet at 30 chars/sec.
- **CAST: OFF (Default Failure)**: Unclosed ** and ``` markers flash as literal raw characters and snap height abruptly once closing backticks arrive.
- **CAST: ON (With Streaming Markdown Stabilizer)**: Virtual delimiter completion styles active text immediately inside a pre-reserved code shell with 0 flicker and 0 layout bounce.

## Engineering Notes

Feeding a partial LLM token stream straight into a standard Markdown parser causes constant visual flicker: unclosed `**bold`, dangling backticks, and open ```ts fences render as raw literal punctuation until the closing token arrives—at which moment the entire paragraph snaps into a styled block and causes violent layout shift. A **Streaming Markdown Stabilizer** virtually terminates open delimiters and memoizes completed blocks so streaming text reads like calm typeset prose.

### Engineering Mechanics

1. **Block-level memoization**: split the stream at settled block boundaries (`\n\n` outside open fences) so finished paragraphs and code blocks render once and never re-parse on subsequent tokens.
2. **Virtual delimiter closure**: on the single active tail block, detect unclosed inline tokens (`**`, `*`, `\``, incomplete `[label](url`) and unclosed ``` code fences, appending synthetic closing markers strictly for the AST parse pass.
3. **Reserve structural shells early**: the instant ```lang\n appears, mount the styled code-block container with fixed header height and minimum body line-height so closing the fence produces `CLS = 0.00`.
4. **Coalesce paint cadence**: buffer micro-token chunks to `requestAnimationFrame` (or 30–50ms batches) so high-speed models never saturate main-thread DOM reconciliation.

## Symptom Triggers & Multilingual Aliases

- **EN**: streaming markdown flicker, llm markdown parser unclosed code block, ai chat markdown layout shift, stabilize streaming markdown react, incomplete markdown tokens, streamdown markdown
- **ZH**: 流式 Markdown 闪烁、AI 回复星号裸露、代码块流式抖动、流式渲染 Markdown 稳态、未闭合代码块补全
