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

## How do you build stick-to-bottom scroll in an AI chat without hijacking user scroll?

Implement a **3-state machine (`pinned` → `detached` → `jumping`)** governed by a **`24px` bottom threshold**, **`0ms` detach on upward user input**, and a **`ResizeObserver`** on the inner transcript container:

1. **`24px` bottom threshold**: Compute `distanceFromBottom = scrollHeight - scrollTop - clientHeight`. Stay in `pinned` only while `distanceFromBottom <= 24px`—wide enough to absorb sub-pixel rounding and wrapped lines, tight enough to yield immediately.
2. **`0ms` upward detach with programmatic write guard**: Listen to passive `wheel` (`deltaY < 0`) and `touchmove` so upward scrolling flips the mode to `detached` before the next token arrives, while a `writingRef` guard prevents programmatic `scrollTo` calls from triggering a false unpin.
3. **`Jump to latest` state machine**: While `detached`, never mutate `scrollTop`; show a floating **`↓ Jump to latest`** pill. Clicking it enters `jumping` (smooth-scrolling down without letting intermediate scroll events re-detach) and returns to `pinned` upon arrival.
4. **Observe height growth via `ResizeObserver`**: Pair with CSS `overflow-anchor: auto` and observe the inner transcript wrapper rather than `useEffect([messages.length])` so wrapped tokens, code highlighting, and expanding tool cards stay anchored.

```tsx
import { useCallback, useEffect, useRef, useState } from 'react';

type ScrollMode = 'pinned' | 'detached' | 'jumping';
const PIN_THRESHOLD_PX = 24;

export function useStickToBottom<T extends HTMLElement, C extends HTMLElement>() {
  const scrollerRef = useRef<T | null>(null);
  const contentRef = useRef<C | null>(null);
  const modeRef = useRef<ScrollMode>('pinned');
  const writingRef = useRef(false);
  const jumpTimerRef = useRef<number | null>(null);
  const [showJumpPill, setShowJumpPill] = useState(false);

  const isNearBottom = (el: HTMLElement) =>
    el.scrollHeight - el.scrollTop - el.clientHeight <= PIN_THRESHOLD_PX;

  const cancelJump = useCallback(() => {
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
  }, []);

  const pinToBottom = useCallback((behavior: ScrollBehavior = 'auto') => {
    const el = scrollerRef.current;
    if (!el) return;
    writingRef.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior });
    requestAnimationFrame(() => {
      writingRef.current = false;
    });
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    const detachNow = () => {
      cancelJump();
      modeRef.current = 'detached';
      setShowJumpPill(true);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) detachNow();
    };
    const onTouchMove = () => {
      if (!isNearBottom(el)) detachNow();
    };
    const onScroll = () => {
      if (writingRef.current) return;
      if (isNearBottom(el)) {
        cancelJump();
        modeRef.current = 'pinned';
        setShowJumpPill(false);
      } else if (modeRef.current !== 'jumping') {
        modeRef.current = 'detached';
        setShowJumpPill(true);
      }
    };

    const ro = new ResizeObserver(() => {
      if (modeRef.current === 'pinned') pinToBottom('auto');
    });
    ro.observe(content);

    el.addEventListener('wheel', onWheel, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelJump();
      ro.disconnect();
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('scroll', onScroll);
    };
  }, [cancelJump, pinToBottom]);

  const jumpToLatest = useCallback(() => {
    cancelJump();
    modeRef.current = 'jumping';
    setShowJumpPill(false);
    pinToBottom('smooth');
    jumpTimerRef.current = window.setTimeout(() => {
      jumpTimerRef.current = null;
      const el = scrollerRef.current;
      if (modeRef.current === 'jumping' && el && isNearBottom(el)) {
        modeRef.current = 'pinned';
      }
    }, 320);
  }, [cancelJump, pinToBottom]);

  return { scrollerRef, contentRef, showJumpPill, jumpToLatest };
}
```

## Symptom Triggers & Multilingual Aliases

- **EN**: stick to bottom scroll, ai chat auto scroll, streaming chat scroll hijack, stop auto scroll when user scrolls up, jump to latest button chat, react llm chat scroll
- **ZH**: 智能贴底滚动、AI 聊天自动滚底、流式输出抢滚动条、向上翻看被强行拉回底部、回到底部按钮、ChatGPT 滚动手感
