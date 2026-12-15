# CSS Text-Wrap Balance (标题均衡换行) — Reference Specification

- **Canonical Slug**: `text-wrap-balance`
- **Spell No.**: `#238`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 标题均衡换行 · 見出し均等折り返し
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/text-wrap-balance
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/text-wrap-balance
- **Live Markdown API**: https://spelltip.com/api/spells/text-wrap-balance.md

## Core Insight

Hero headlines ending with one lonely orphan word? One CSS line—text-wrap: balance—equalizes every line.

> 中文要点：主标题折行后总在末行孤零零挂着一个词？一行 CSS text-wrap: balance 自动均衡每行宽度。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop my hero heading from leaving one awkward single word alone on the last line across different screen sizes.
> 别让我的主标题在不同屏幕宽度下最后一行孤零零只剩一个词，让每行字数看起来更均衡。

### Canonical Prompt Spec (After)

```text
Apply CSS text-wrap: balance (Tailwind text-balance) to short display headlines (h1–h3), card titles, and modal headers paired with a max-width (18ch–26ch) and zero manual <br> breaks; reserve text-wrap: pretty (text-pretty) for multi-sentence body paragraphs to eliminate trailing orphans without over-shrinking line length.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Resize a centered multi-word hero headline across 320px–450px breakpoints while measuring each line’s fill bar.
- **CAST: OFF (Default Failure)**: Greedy wrapping fills Line 1 to 100% and strands a single lonely orphan word ("Orphans") at ~20% width on the final line.
- **CAST: ON (With CSS Text-Wrap Balance)**: text-wrap: balance redistributes words into nearly identical line widths across every breakpoint with zero manual <br> tags.

## Engineering Notes

Default browser line-breaking (`text-wrap: wrap`) is strictly greedy: it packs Line 1 until the container edge and dumps whatever single word remains onto Line 2, leaving awkward "orphan" endings across hero headings, card titles, and modals. **`text-wrap: balance`** instructs the layout engine to equalize line widths across short multi-line headings without manual `<br>` hacks.

### Engineering Mechanics

1. Apply **`text-wrap: balance;`** (Tailwind `text-balance`) exclusively to short display text—`h1`–`h3` headlines, card titles, tooltips, and callout captions (browsers cap balancing at ~6–10 lines to keep layout fast).
2. Use **`text-wrap: pretty;`** (Tailwind `text-pretty`) instead on long body paragraphs, where preventing trailing orphans matters without shrinking earlier lines aggressively.
3. Combine `text-wrap: balance` with an explicit readable `max-width` (`16ch–26ch` for hero headings) so centered titles look typeset by hand at every responsive breakpoint.
4. Keep zero hardcoded `<br>` tags for line aesthetics—they shatter across mobile widths and translations, whereas `text-wrap: balance` adapts cleanly across all 10 languages.

## Symptom Triggers & Multilingual Aliases

- **EN**: text-wrap balance, prevent orphan word css, balanced headline wrapping, text-wrap balance vs pretty, tailwind text-balance, widow orphan typography css
- **ZH**: 标题均衡换行、消除孤词 CSS、text-wrap balance、末行只剩一个字、标题折行不好看、text-balance
