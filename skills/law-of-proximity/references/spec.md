# Law of Proximity (格式塔接近性) — Reference Specification

- **Canonical Slug**: `law-of-proximity`
- **Spell No.**: `#225`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 格式塔接近性 · 近接の法則（ゲシュタルト）
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/law-of-proximity
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/law-of-proximity
- **Live Markdown API**: https://spelltip.com/api/spells/law-of-proximity.md

## Core Insight

Quantize spacing onto a tokenized 4px scale and encode logical ownership through Gestalt proximity—tight inside groups, wider between them, widest outside nested cards.

> 中文要点：以 4px 倍数令牌化全局间距，按元素逻辑与嵌套层级践行格式塔接近性——组内紧贴、组间拉开、内距小于外距，不加边框也能一眼看清归属。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix the spacing across these nested settings cards and form fields so it is immediately clear which helper note belongs to which input and the layout stops feeling cramped and inconsistent.
> 调整一下这套嵌套设置卡片和表单的间距，现在提示说明看不出属于上面还是下面那一行，整体留白也很散乱。

### Canonical Prompt Spec (After)

```text
Enforce a tokenized 4px-step spatial system driven by the Gestalt Law of Proximity across all logical relationships and nested containers: define CSS spacing tokens in multiples of 4px (--sp-1: 4px, --sp-2: 8px, --sp-3: 12px, --sp-4: 16px, --sp-6: 24px, --sp-8: 32px), maintain at least a 1:3 intra-group to inter-group ratio (e.g. 4px between a field and its helper note vs. 12px before the next field), strictly satisfy monotonic nesting (gap_intra < gap_inter < card_padding < section_gap, e.g. 4px < 12px < 16px < 24px), ban arbitrary off-grid values and uniform flat stacks, and bind visual pairs semantically with aria-describedby.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Click (or press Space) to reveal the ownership connector, or drag "Only visible to you" vertically between Phone and Email.
- **CAST: OFF (Default Failure)**: The caption floats dead-center (16px / 16px, 1:1 ambiguity) inside cramped 12px card padding—forcing you to click before realizing it explains Phone.
- **CAST: ON (With Law of Proximity)**: Tokenized 4px steps snap the caption to 4px below Phone, 16px above Email (1:4 ratio), and open card padding to 24px (4px < 16px < 24px)—making ownership unmistakable with zero extra dividers.

## Engineering Notes

When a helper caption like "Only visible to you" floats halfway between a Phone field and an Email field—or when inner gaps exceed card padding and sibling cards collide—interfaces feel scattered even when fonts and colors look polished. Grounded in Gestalt psychology, the **Law of Proximity** paired with a **tokenized 4px spatial system** turns whitespace itself into unambiguous structure: tight gaps bind siblings into a unit, wider gaps separate groups, and nested containers obey a strict inner-to-outer cadence.

### Engineering Mechanics

1. **Quantize Every Gap onto a Tokenized 4px Scale**: define primitive CSS tokens in multiples of `4px` (`--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-6: 24px`, `--sp-8: 32px`) and bind semantic roles (`--space-intra`, `--space-inter`, `--space-pad`, `--space-outer`)—banning ad-hoc off-grid numbers (`9px`, `10px`, `13px`).
2. **Enforce >= 1:3 Intra-Group vs. Inter-Group Contrast**: keep a control and its helper caption tightly coupled (`4px`) while separating the next field by at least `3×` that distance (`12px–16px`), eliminating uniform flat stacks (`space-y-3`) where captions float in no-man's-land.
3. **Obey Monotonic Nested Hierarchy (`inner < padding < outer`)**: across every nested container, inner element spacing MUST stay strictly smaller than the container's own padding, which in turn stays smaller than gaps between sibling containers (e.g., `4px < 12px < 16px < 24px`).
4. **Mirror Visual Grouping in Semantic DOM & Accessibility**: wrap each logical field unit in its own flex/grid container and wire helper notes via `aria-describedby` so assistive technology perceives identical ownership.

## Symptom Triggers & Multilingual Aliases

- **EN**: law of proximity, gestalt spacing, 4px spacing tokens, nested spacing hierarchy, ambiguous form helper text, inner less than outer padding, design tokens spacing scale
- **ZH**: 格式塔接近性、格式塔原则、4px 全局间距体系、间距 token 化、嵌套间距内紧外松、标签像挂错行、看不出说明属于哪项、表单分组间距
