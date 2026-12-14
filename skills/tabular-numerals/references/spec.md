# Tabular Numerals (等宽数字) — Reference Specification

- **Canonical Slug**: `tabular-numerals`
- **Spell No.**: `#236`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 等宽数字 · 等幅数字
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/tabular-numerals
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/tabular-numerals
- **Live Markdown API**: https://spelltip.com/api/spells/tabular-numerals.md

## Core Insight

Timers and prices jittering sideways on every tick? One spell—tabular-nums—locks them solid.

> 中文要点：倒计时或价格一跳动，整行字跟着左右抽搐？一句 tabular-nums，数字稳如磐石。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop the live stopwatch and price ticker from shaking horizontally every time the digits update.
> 修复秒表倒计时和实时价格数字一变化，整行字和单位就左右乱抖的问题。

### Canonical Prompt Spec (After)

```text
Eliminate horizontal digit jitter with Tabular Numerals: apply font-variant-numeric: tabular-nums (and font-feature-settings: "tnum" 1) to all live timers, counters, price tickers, and data-table numeric columns so digits 0–9 share identical fixed advance width with 0.0px horizontal drift, and right-align stacked numeric columns.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Run a live millisecond timer or price ticker using a proportional UI font.
- **CAST: OFF (Default Failure)**: Proportional digits vary in advance width ("1" narrower than "8"), making decimals, labels, and adjacent columns jitter horizontally every frame.
- **CAST: ON (With Tabular Numerals)**: Enabling font-variant-numeric: tabular-nums locks every digit 0–9 to an identical cell width while keeping the original UI font intact.

## Engineering Notes

Most modern sans-serif fonts ship proportional digits by default—`1` is dramatically narrower than `8` or `0`. The moment a stopwatch, countdown timer, or live market ticker starts updating, every digit change shifts the entire row left and right like a nervous glitch, dragging unit badges and decimal points along with it. **Tabular Numerals** lock every digit `0–9` into an identical fixed-width slot so values update cleanly in place with `0.0px` horizontal drift.

### Engineering Mechanics

1. Apply **`font-variant-numeric: tabular-nums;`** (Tailwind `tabular-nums`, OpenType `font-feature-settings: "tnum" 1`) to every live timer, counter, KPI readout, price ticker, and numeric table column.
2. Pair `tabular-nums` with **right alignment** in financial tables and leaderboards so decimal points, commas, and trailing units (`USD`, `SEC`, `ms`) form razor-straight vertical columns.
3. Verify your chosen webfont actually ships `tnum` glyph metrics (SF Pro, Inter, IBM Plex, and Roboto do; some display faces omit them—fall back to a monospace numeral stack when absent).
4. Keep static prose paragraphs on default proportional figures (`proportional-nums`) where tighter kerning around `1` reads naturally inside sentences.

## Symptom Triggers & Multilingual Aliases

- **EN**: tabular numerals, tabular-nums, jittering timer numbers, price ticker shaking horizontally, fixed width digits css, opentype tnum
- **ZH**: 等宽数字、倒计时左右抽搐、价格跳动抖动、tabular-nums、数字宽度不一致、小数点对齐
