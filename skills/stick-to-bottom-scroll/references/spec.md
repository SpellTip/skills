# Stick-to-Bottom Scroll (智能贴底滚动) — Reference Specification

- **Canonical Slug**: `stick-to-bottom-scroll`
- **Spell No.**: `#343`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 智能贴底滚动 · スマート最下部追従スクロール
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/stick-to-bottom-scroll
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/stick-to-bottom-scroll
- **Live Markdown API**: https://spelltip.com/api/spells/stick-to-bottom-scroll.md

## Core Insight

AI chat streaming yanking you back down whenever you scroll up to read? Enforce Stick-to-Bottom Scroll.

> 中文要点：AI 流式回复时想往上翻看上文，结果每次出新字都被强行拽回底部？正解叫 Stick-to-Bottom Scroll。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix our streaming AI chat scroll so it follows new tokens at the bottom, but immediately stops auto-scrolling if the user scrolls up to read.
> 修一下 AI 流式聊天框的自动滚动：在底部时自动跟新消息，但只要用户往上翻看上文就立刻停止拽回，并显示回到底部按钮。

### Canonical Prompt Spec (After)

```text
Implement Stick-to-Bottom Scroll for the streaming chat container: track isPinned = (scrollHeight - scrollTop - clientHeight <= 24), guard programmatic scroll updates so upward user wheel/touch scrolling detaches in 0ms without fighting the reader, observe inner content growth via ResizeObserver to auto-pin only while isPinned is true, and render a non-intrusive "↓ Jump to latest" pill whenever detached.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Scroll upward to read an earlier line while assistant tokens continue streaming every 500ms.
- **CAST: OFF (Default Failure)**: Every incoming token unconditionally calls scrollTop = scrollHeight, yanking the user back to the bottom and making history unreadable.
- **CAST: ON (With Stick-to-Bottom Scroll)**: Upward scroll detaches pin immediately (0 yanks), surfaces a "↓ Jump to latest (+N)" pill, and re-pins smoothly when returning within 24px of bottom.

## Engineering Notes

In LLM chat interfaces and live log tailers, naively calling `scrollTop = scrollHeight` on every streamed chunk creates an infuriating tug-of-war: the instant a reader scrolls upward to inspect earlier code, the very next token yanks them back to the bottom. **Stick-to-Bottom Scroll** keeps the viewport pinned *only* while the user is already anchored near the bottom and yields control the millisecond they scroll away.

### Engineering Mechanics

1. Track a single boolean `isPinned` updated on user scroll/wheel/touch events: `distanceFromBottom = scrollHeight - scrollTop - clientHeight`; stay pinned only when `distanceFromBottom <= 24px`.
2. **Distinguish programmatic from user scrolls**: guard auto-scroll updates (or observe `wheel` / `pointerdown` upward intent) so container height growth never triggers a false unpin—and user upward scrolls detach in `0ms`.
3. When detached (`!isPinned`) while tokens keep streaming, never touch `scrollTop`; surface a subtle **`↓ Jump to latest`** pill with an unread indicator so the user re-engages on their own terms.
4. Pair with CSS `overflow-anchor: auto` and observe content growth via `ResizeObserver` on the inner transcript wrapper rather than relying only on React message array length.

## Symptom Triggers & Multilingual Aliases

- **EN**: stick to bottom scroll, ai chat auto scroll, streaming chat scroll hijack, stop auto scroll when user scrolls up, jump to latest button chat, react llm chat scroll
- **ZH**: 智能贴底滚动、AI 聊天自动滚底、流式输出抢滚动条、向上翻看被强行拉回底部、回到底部按钮、ChatGPT 滚动手感
