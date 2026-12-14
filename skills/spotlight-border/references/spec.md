# Spotlight Border (光标聚光边框) — Reference Specification

- **Canonical Slug**: `spotlight-border`
- **Spell No.**: `#237`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 光标聚光边框 · スポットライトボーダー
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/spotlight-border
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/spotlight-border
- **Live Markdown API**: https://spelltip.com/api/spells/spotlight-border.md

## Core Insight

Why Linear and Raycast card grids glow seamlessly across every neighboring border as your mouse glides by: Spotlight Border.

> 中文要点：Linear 和 Raycast 官网卡片为什么光标一划过，相邻几张卡的边框会像探照灯一样连片亮起？叫 Spotlight Border。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this dark card grid glow smoothly along the borders wherever my mouse moves, like Linear or Vercel.
> 让这组暗色卡片像 Linear 或 Vercel 官网那样，鼠标滑过时周围相邻卡片的边框会跟着亮起聚光灯效果。

### Canonical Prompt Spec (After)

```text
Implement a Spotlight Border card grid: track pointermove on the shared grid container and project (clientX - cardRect.left, clientY - cardRect.top) into every card so glow spills across gutters; render each card as a 1px-padded outer wrapper using radial-gradient(200px circle at var(--spot-x) var(--spot-y), accentGlow, subtleBorder 70%) masking a solid opaque inner surface, add a restrained radial surface sheen (~12% alpha) inside, and degrade cleanly on touch or prefers-reduced-motion.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Move the cursor across the narrow center cross-gutter separating four dark cards.
- **CAST: OFF (Default Failure)**: Every card relies on isolated :hover — hovering the gutter leaves all four borders completely dark.
- **CAST: ON (With Spotlight Border)**: One shared pointer projection illuminates all four neighboring 1px corners simultaneously with smooth radial falloff.

## Engineering Notes

Default card grids isolate hover feedback with per-card `:hover` borders—leaving neighboring cards pitch-black across the gutter until the pointer physically crosses their edge. **Spotlight Border** (mouse-tracking radial border glow) tracks one shared pointer coordinate at the grid container level and projects it into every tile's local coordinate space, illuminating all nearby 1px seams simultaneously.

### Engineering Mechanics

1. Listen to `pointermove` on the **parent grid container**, never only on individual cards, and write each card's relative offset `(--spot-x, --spot-y)` from `clientX - cardRect.left` so light spills continuously across gaps.
2. Wrap each card in a **1px padded outer shell** painted with `radial-gradient(200px circle at var(--spot-x) var(--spot-y), accent, hairline 70%)`, then place a solid inner surface inside to mask everything except the luminous 1px rim.
3. Layer a much subtler **radial interior specular wash** (`8%–16%` alpha) inside the card body so the surface catches soft ambient falloff without washing out text contrast.
4. Fall back gracefully on touch devices and `prefers-reduced-motion` by parking a subtle static accent edge instead of chasing taps.

## Symptom Triggers & Multilingual Aliases

- **EN**: spotlight border, mouse tracking glow, linear card hover, vercel border glow, radial border highlight, bento card spotlight, cursor proximity border
- **ZH**: 光标聚光边框、探照灯边框、鼠标跟随发光边框、卡片边框跟随鼠标、Linear 卡片发光、相邻卡片边框一起亮、高光边框效果
