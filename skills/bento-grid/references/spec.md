# Bento Grid (便当盒网格) — Reference Specification

- **Canonical Slug**: `bento-grid`
- **Spell No.**: `#023`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 便当盒网格 · ベントーグリッド
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/bento-grid
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/bento-grid
- **Live Markdown API**: https://spelltip.com/api/spells/bento-grid.md

## Core Insight

Stop telling AI “make this dashboard cleaner”—Apple’s asymmetrical keynote grid is called a Bento Grid.

> 中文要点：别再让 AI “把仪表盘排整齐一点”——苹果发布会那种主次分明的模块布局，叫 Bento Grid。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Redesign this dashboard metrics list so it looks cleaner and easier to scan.
> 重新设计这个仪表盘指标列表，让它更整洁、更好扫读。

### Canonical Prompt Spec (After)

```text
Refactor the flat metrics stack into an asymmetrical Bento Grid: dedicate one 2x2 focal hero cell with accent border, large serif display value, and inline sparkline; pair it with one wide secondary summary module and compact stacked micro-metric tiles sharing uniform hairline borders and tight gutters.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Present four product telemetry metrics on one summary dashboard panel.
- **CAST: OFF (Default Failure)**: Four dead-equal boxes compete equally for attention, forcing users to scan every cell like a flat spreadsheet.
- **CAST: ON (With Bento Grid)**: One dominant 2×2 focal hero cell pairs with an asymmetrical wide tile and compact micro-tiles so the primary signal lands in under 200ms.

## Engineering Notes

When every metric row shares identical width, height, and typographic weight, users must read top-to-bottom like a spreadsheet just to find what matters. A **Bento Grid** encodes priority directly into geometry.

By combining one dominant **2×2 anchor cell** with tight asymmetrical secondary clusters, the eye lands on the primary signal in under 200ms and scans supporting telemetry effortlessly.

### Structural Rules

1. **Strict Visual Anchor**: designate exactly *one* hero cell (spanning 2×2 or 50% width) with a distinct accent treatment and larger display numeral.
2. **Asymmetrical Rhythm**: pair one wide horizontal module with compact square or stacked micro-tiles so cells never form a uniform checkerboard.
3. **Shared Hairline Gutters**: lock every cell to a disciplined grid gap and matching border stroke so density feels calm rather than cluttered.
4. **Progressive Density**: hero cell carries a micro-chart or sparkline; compact corner cells strip down to pure label + value pairs.

## Symptom Triggers & Multilingual Aliases

- **EN**: messy dashboard, boring vertical list, visual hierarchy, scannable layout, feature showcase grid, asymmetrical cards, information architecture, metrics layout feels flat
- **ZH**: 便当盒网格、便当盒布局、仪表盘太乱、列表太单调、视觉层级、非对称卡片、信息架构、指标卡片难扫读、仪表盘像表格一样难扫、指标都在抢第一眼
