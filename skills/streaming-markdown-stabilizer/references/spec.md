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

## How do you stop streaming Markdown code blocks and bold text from flickering?

Run a pure **pre-parse closure pass** on the single active tail block—closing **half-open code fences (` ``` `)** and dangling inline delimiters (`**`, `` ` ``, incomplete `[label](url`) strictly for rendering—while keeping the stored raw stream untouched and memoizing every settled block above it:

1. **Close half-open code fences before AST parsing**: Count fence lines (`/^\s*```/gm`). Whenever the count is odd, append `\n` + three backticks before parsing so the styled code container mounts on the very first line with `CLS = 0.00`.
2. **Close dangling inline tokens**: Outside fenced blocks, append a closing backtick or `**` whenever the count is odd, and hide incomplete trailing `[label](url` fragments until `)` arrives.
3. **Block-level memoization**: Split the stream at blank lines (`\n\n`) outside open fences and wrap finished blocks in `React.memo` so earlier paragraphs and code blocks never re-parse on subsequent tokens.
4. **Coalesce paint cadence**: Buffer high-speed token chunks to `requestAnimationFrame` (or 30–50ms batches) to keep main-thread reconciliation smooth.

````tsx
import { memo, useMemo } from 'react';
import Markdown from 'react-markdown';

export function stabilizeStreamingMarkdown(raw: string): string {
  const fenceMatches = raw.match(/^\s*```/gm) ?? [];
  if (fenceMatches.length % 2 === 1) {
    return raw + '\n```';
  }

  let tail = raw;
  const outsideFences = tail.replace(/```[\s\S]*?```/g, '').replace(/\\./g, '');
  const hasOpenInlineCode = ((outsideFences.match(/`/g) ?? []).length) % 2 === 1;
  if (hasOpenInlineCode) {
    tail += '`';
  }
  const outsideCode = (hasOpenInlineCode ? outsideFences + '`' : outsideFences).replace(/`[^`]*`/g, '');
  if (((outsideCode.match(/\*\*/g) ?? []).length) % 2 === 1) {
    tail += '**';
  }
  return tail.replace(/\[([^\]]+)\]\([^)]*$/, '$1');
}

function splitSafeBlocks(markdown: string): string[] {
  if (/^\s*\[[^\]]+\]:\s+\S/m.test(markdown)) return [markdown];
  const lines = markdown.split('\n');
  const blocks: string[] = [];
  let buf: string[] = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const next = lines[i + 1] ?? '';
    if (/^\s*```/.test(line)) inFence = !inFence;
    const isContinuation = /^(?:\s{2,}|\t|>)/.test(next);
    if (!inFence && line.trim() === '' && buf.length > 0 && !isContinuation) {
      blocks.push(buf.join('\n'));
      buf = [];
    } else {
      buf.push(line);
    }
  }
  if (buf.length > 0) blocks.push(buf.join('\n'));
  return blocks;
}

const SettledBlock = memo(({ content }: { content: string }) => (
  <Markdown>{content}</Markdown>
));

export function StreamingMarkdown({ stream, isStreaming = true }: { stream: string; isStreaming?: boolean }) {
  const blocks = useMemo(() => splitSafeBlocks(stream), [stream]);
  const settled = blocks.slice(0, -1);
  const rawTail = blocks.length > 0 ? blocks[blocks.length - 1]! : '';
  const activeTail = isStreaming ? stabilizeStreamingMarkdown(rawTail) : rawTail;

  return (
    <div className="space-y-3">
      {settled.map((block, i) => <SettledBlock key={i} content={block} />)}
      {activeTail && <Markdown>{activeTail}</Markdown>}
    </div>
  );
}
````

## Symptom Triggers & Multilingual Aliases

- **EN**: streaming markdown flicker, llm markdown parser unclosed code block, ai chat markdown layout shift, stabilize streaming markdown react, incomplete markdown tokens, streamdown markdown
- **ZH**: 流式 Markdown 闪烁、AI 回复星号裸露、代码块流式抖动、流式渲染 Markdown 稳态、未闭合代码块补全
