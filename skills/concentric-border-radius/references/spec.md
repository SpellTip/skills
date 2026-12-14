# Concentric Border Radius (同心圆角) — Reference Specification

- **Canonical Slug**: `concentric-border-radius`
- **Spell No.**: `#235`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 同心圆角 · 同心角丸
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/concentric-border-radius
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/concentric-border-radius
- **Live Markdown API**: https://spelltip.com/api/spells/concentric-border-radius.md

## Core Insight

Nested cards look subtly off? Tell AI to use Concentric Radius (outer = inner + padding).

> 中文要点：嵌套卡片的圆角总觉得哪里别扭？告诉 AI 用同心圆角（外圆角 = 内圆角 + 边距）。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> The rounded corners on this nested card and its inner image look slightly awkward and uneven—make them fit together cleanly.
> 这个嵌套卡片和里面小卡片的圆角看着总觉得不太协调、拐角空隙不均匀，帮我调顺眼。

### Canonical Prompt Spec (After)

```text
Fix nested container corners with Concentric Border Radius: define --inner-radius and --container-padding CSS variables and set the outer wrapper to border-radius: calc(var(--inner-radius) + var(--container-padding)) (or rInner = max(0, rOuter - padding)) so both arcs share the exact same geometric center and maintain identical band thickness along straight edges and the 45deg corner diagonal.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Nest a rounded card or button inside a padded container and inspect the diagonal corner gap.
- **CAST: OFF (Default Failure)**: Using identical border-radius on outer and inner boxes makes the diagonal gap swell wider than the straight padding.
- **CAST: ON (With Concentric Border Radius)**: Setting r_outer = r_inner + padding aligns both arcs on one shared center point so border spacing stays perfectly even around the bend.

## Engineering Notes

When a rounded button, media tile, or inner card sits inside a rounded container with the **exact same `border-radius`**, the diagonal corner gap balloons wider than the straight top and side padding—making the frame look subtly pinched and amateurish. **Concentric Border Radius** aligns both arc centers onto the exact same geometric origin so the surrounding band holds a constant thickness all the way around the bend.

### Engineering Mechanics

1. Compute outer and inner radii from one deterministic rule: **`R_outer = R_inner + padding`** (equivalently `R_inner = max(0, R_outer - padding)` when the shell radius is fixed).
2. Store `--r-inner` and `--card-pad` as CSS custom properties and derive `border-radius: calc(var(--r-inner) + var(--card-pad))` on the wrapper so spacing edits never break concentricity.
3. Verify along the **45° diagonal**: equal radii create a swollen `padding * √2` corner pocket, whereas concentric radii keep the 45° corner distance strictly identical to the straight edge `padding`.
4. When nesting three layers deep (shell → panel → pill) or when `padding >= R_outer`, clamp inner radii cleanly to `0` (or step down to a subtle `4–6px` hairline radius) instead of negative values.

## Symptom Triggers & Multilingual Aliases

- **EN**: concentric border radius, nested rounded corners look off, outer radius equals inner plus padding, uneven card corner gap, css calc border-radius, nested card padding radius
- **ZH**: 同心圆角、嵌套卡片圆角别扭、外圆角等于内圆角加边距、斜角空隙不均、嵌套圆角公式、卡片圆角对齐
