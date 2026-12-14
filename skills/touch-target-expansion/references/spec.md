# Touch Target Expansion (触控热区扩展) — Reference Specification

- **Canonical Slug**: `touch-target-expansion`
- **Spell No.**: `#415`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 触控热区扩展 · タップ領域拡張
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/touch-target-expansion
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/touch-target-expansion
- **Live Markdown API**: https://spelltip.com/api/spells/touch-target-expansion.md

## Core Insight

Tiny × icon looks crisp at 16px yet never misses a thumb tap? The trick is Touch Target Expansion.

> 中文要点：小关闭键看着只有 16px，拇指随手一点却从不落空？秘密是隐形 44px 触控热区扩展。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make these small toolbar icons much easier to tap with a thumb without making the icons look huge.
> 让这些小图标不用放大外观也能轻松用手指点中，别老点偏落空。

### Canonical Prompt Spec (After)

```text
Apply Touch Target Expansion to compact icon controls: keep the visual icon crisp at 20pt while expanding its invisible interactive hitbox to at least 44x44pt (iOS HIG) / 48x48dp (Android) using hitSlop, TouchDelegate, point(inside:with:), or a negative-inset ::after layer, and enforce disjoint bounds or nearest-center tie-breaking so neighboring icons never steal direct taps.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Tap 8pt to the right of a 20pt icon, then tap the center of its neighboring icon.
- **CAST: OFF (Default Failure)**: The first tap misses outside the visible glyph bounds; only the direct hit on the neighbor registers.
- **CAST: ON (With Touch Target Expansion)**: Invisible 44×44pt hitboxes let the first tap trigger the original icon while the second still cleanly activates only the neighbor.

## Engineering Notes

Toolbar icons, close glyphs, and inline checkboxes often look sharp at `16–20pt`, but human fingertips cover roughly `44pt` of glass. Binding hit-testing strictly to the painted pixels turns every tap into a frustrating game of darts. **Touch Target Expansion** enlarges the invisible interactive hitbox while leaving visual geometry untouched.

### Engineering Mechanics

1. Guarantee a minimum interactive hit area of **`44×44pt`** (Apple HIG) or **`48×48dp`** (Android Material / WCAG 2.5.8 target sizing) even when the drawn glyph is `16–20pt`.
2. Expand the hit zone **without inflating layout flow**—via `point(inside:with:)` override on iOS, `TouchDelegate` / `minimumInteractiveComponentSize()` on Android, React Native `hitSlop`, or a positioned `::after` pseudo-element inset on Web.
3. Guard against **neighbor overlap**: keep expanded hitboxes mutually disjoint or resolve overlapping regions by **nearest-center Voronoi tie-breaking** so expanding icon A never steals direct taps on icon B.
4. Keep pressed highlights and focus indicators visually centered around the crisp icon glyph so expanded bounds feel natural rather than boxy.

## Symptom Triggers & Multilingual Aliases

- **EN**: touch target expansion, hit slop, 44pt minimum tap target, small icons hard to tap, invisible hitbox, touchdelegate
- **ZH**: 触控热区扩展、点击热区扩大、图标看得到点不中、点小按钮经常落空、44pt 命中区域、隐形热区
