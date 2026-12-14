# Editorial (杂志排版风) — Reference Specification

- **Canonical Slug**: `editorial-layout`
- **Spell No.**: `#803`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 杂志排版风 · エディトリアル
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/editorial-layout
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/editorial-layout
- **Live Markdown API**: https://spelltip.com/api/spells/editorial-layout.md

## Core Insight

Blog or landing page reading like dry release notes? Give it print authority with Editorial layout.

> 中文要点：博客和官网文章像干巴巴的文档堆砌？用衬线大标题、暖纸底色与细线节奏做出纸刊质感，叫 Editorial。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this article page feel like a refined print magazine with warm paper tones, serif headlines, thin dividers, and airy columns.
> 把这个文章页面改成高端纸质杂志排版风：暖纸底色、衬线大标题、细分割线和有节奏的分栏留白。

### Canonical Prompt Spec (After)

```text
Style this content layout in refined Editorial magazine craft: use a warm archival paper surface (#F7F3EA) with deep charcoal ink (#1A1916) and a muted terracotta accent (#9E3B24); pair a high-contrast serif display headline (with selective italic emphasis) against uppercase tracked monospace mastheads and captions; replace boxed cards and drop shadows with 1px hairline dividers (rgba(26,25,22,0.22)); and compose an asymmetric reading spread with a 2-line drop cap, airy 1.55 line-height, and captioned sidebar notes or italic pull quotes.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Flip between article spreads to compare generic blocks against print-inspired editorial typography.
- **CAST: OFF (Default Failure)**: Uniform dark wireframe rows with flat headings, no serif/mono contrast, and cramped rhythm.
- **CAST: ON (With Editorial)**: Warm archival paper ground, high-contrast display serif titles paired with quiet mono metadata, 1px hairline column rules, and generous editorial whitespace.

## Engineering Notes

Uniform sans-serif paragraphs in narrow dark cards turn thoughtful essays and brand stories into forgettable release notes. **Editorial** layout borrows centuries of print magazine craft—pairing expressive high-contrast serif display type with warm archival paper, delicate hairline rules, and asymmetric reading columns.

### Style Rules

1. **Warm Archival Paper & Soft Ink**: swap sterile `#FFFFFF` or muddy dark gray for warm cotton paper (`#F7F3EA`) and deep charcoal ink (`#1A1916`) with one restrained editorial accent (e.g. terracotta `#9E3B24`).
2. **Expressive Serif Display + Mono Metadata**: contrast an elegant high-contrast serif display headline (with selective *italic* emphasis) against crisp tracked uppercase monospace mastheads and figure captions.
3. **Hairline Structural Rhythm**: frame issues, sections, and columns with `1px` low-opacity rules (`rgba(26,25,22,0.22)`) instead of heavy boxes or rounded cards.
4. **Print Reading Mechanics**: constrain body columns to comfortable measure with airy `1.5–1.65` line height, anchoring openings with a 2-line drop cap, inset figure plates, or oversized italic pull quotes.

## Symptom Triggers & Multilingual Aliases

- **EN**: editorial layout, magazine style, print typography, serif headline warm paper, drop cap hairline divider, blog looks boring, kinfolk aesthetic
- **ZH**: 杂志风、杂志排版风、期刊排版、衬线标题、暖纸风格、博客太像文档、纸刊高级感
