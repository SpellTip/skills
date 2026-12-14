# Toast Stacking (深度堆叠通知) — Reference Specification

- **Canonical Slug**: `toast-stacking`
- **Spell No.**: `#342`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 深度堆叠通知 · トーストスタッキング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/toast-stacking
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/toast-stacking
- **Live Markdown API**: https://spelltip.com/api/spells/toast-stacking.md

## Core Insight

Collapse burst notifications into a depth-scaled 3D deck that fans out cleanly on hover instead of building a screen-blocking wall.

> 中文要点：高频通知默认收拢为近大远小的卡片叠层，悬停时平滑展开成完整列表，不再砌起遮挡半屏的弹窗高墙。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stack multiple toast notifications neatly like Sonner so they collapse behind the latest toast and expand when hovered.
> 多条 Toast 通知别竖着排成一堵挡屏的高墙，做成类似 Sonner 那种默认叠在一起、鼠标移上去再展开的堆叠卡片。

### Canonical Prompt Spec (After)

```text
Implement Sonner-style Toast Stacking: position toasts absolutely from a single corner anchor, collapse stacked items behind index 0 with translateY(-i * 12px) scale(1 - i * 0.05) and descending opacity/z-index (capping visible peeks to 3), smoothly expand to full vertical spacing at scale(1) on hover or focus-within while pausing auto-dismiss timers, and announce updates via aria-live="polite".
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Dispatch 3–4 consecutive toast notifications, then hover over the bottom-right notification corner.
- **CAST: OFF (Default Failure)**: Every toast stacks at full height in a rigid vertical column, covering over 60% of the workspace corner.
- **CAST: ON (With Toast Stacking)**: Older toasts tuck cleanly behind the newest card at stepped scale (keeping occlusion under 20%) and fan out smoothly on hover.

## Engineering Notes

Triggering three or four async notifications in quick succession with a naive `flex-col gap-3` stack quickly builds a towering vertical wall that buries corner buttons, forms, and chat composers. **Toast Stacking** (popularized by Sonner and macOS Notification Center) collapses older toasts cleanly behind the newest card with progressive scale and vertical peek, expanding into a full readable column on hover or focus.

### Engineering Mechanics

1. Anchor every toast to the same bottom corner via `position: absolute` and compute its **collapsed depth transform** from index `i`: `translateY(-i * 12px) scale(1 - i * 0.05)` with descending `opacity` and `z-index`.
2. Cap visible stacked cards to **3 visible peeks** (hiding index `>= 3` at `opacity: 0`) while tracking the total queue so bursts never occlude more than ~20% of the viewport corner.
3. On container `pointerenter` / `focus-within`, transition every card smoothly to its **expanded offset** (`translateY(-sumPrevHeights)`, `scale(1)`, `opacity: 1`) and **pause auto-dismiss timers** while the user inspects or dismisses items.
4. Expose an accessible `aria-live="polite"` region (or `assertive` only for critical errors) and allow swipe/click dismissal of individual items without jumping remaining cards.

## Symptom Triggers & Multilingual Aliases

- **EN**: toast stacking, sonner toast stack, collapsed notification deck, hover expand toasts, stacked snackbar, notification occlusion, multiple toasts blocking ui
- **ZH**: 深度堆叠通知、Toast 堆叠、通知折叠展开、Sonner 风格通知、多条弹窗挡住界面、堆叠卡片通知
