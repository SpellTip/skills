---
name: law-of-proximity
description: "Generate tokenized 4px-step Gestalt spacing scales (CSS custom properties or Tailwind v4 @theme) and audit nested UI spacing for 1:3 proximity ratios, 4px quantization, and inner < padding < outer hierarchy. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: law of proximity, gestalt spacing, 4px spacing tokens, nested spacing hierarchy, 格式塔接近性, 格式塔原则, 4px 全局间距体系."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "225"
  chapter: "visual"
  capability: "gestalt-spacing-token-generator-and-auditor"
  demo: "https://spelltip.com/en/spell/law-of-proximity"
  repository: "https://github.com/SpellTip/skills"
---

# Law of Proximity (格式塔接近性 / 近接の法則（ゲシュタルト）)

Quantize spacing onto a tokenized 4px scale and encode logical ownership through Gestalt proximity—tight inside groups, wider between them, widest outside nested cards.

> **Capability**: Generates 4px-step tokenized Gestalt spatial systems (CSS variables & Tailwind v4 @theme) enforcing >= 1:3 intra/inter proximity ratios and monotonic nested spacing (intra < inter < pad < outer), plus audits arbitrary spacing tuples for off-grid drift and nesting inversions.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/law-of-proximity](https://spelltip.com/en/spell/law-of-proximity)

## When to Use This Skill

- Form helper text floats equidistantly between inputs, sibling cards feel cramped together while inner rows drift apart, or padding uses arbitrary off-grid numbers (9px, 13px, 15px).
- User asks for "Law of Proximity", "4px spacing tokens", "Gestalt spacing", "nested card padding vs gap", or "fix messy UI spacing".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --base 4 --density default --format css
node scripts/generate.mjs --base 4 --density relaxed --format tailwind
node scripts/generate.mjs --audit 13,13,10,9 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Quantize every spacing token onto exact multiples of `4px` (`--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-6: 24px`, `--sp-8: 32px`), banning arbitrary off-grid values (`9px`, `10px`, `13px`, `15px`).
2. Enforce at least a `1:3` ratio between intra-group spacing (field ↔ helper note) and inter-group spacing (field group ↔ next field group), e.g., `4px` vs `12px` or `4px` vs `16px`.
3. Maintain strict monotonic nesting across every container level: `gap_intra < gap_inter < card_padding < section_gap` (e.g., `4px < 12px < 16px < 24px`), never letting inner gaps exceed container padding or sibling gaps.
4. Pair visual proximity with semantic DOM grouping and `aria-describedby` links between inputs and their helper captions.

## Common Pitfalls to Avoid

- Applying one flat `space-y-3` / `gap-3` stack across labels, inputs, captions, and sibling sections erases visual ownership and leaves helper captions floating halfway between rows.
- Making card inner padding smaller than internal vertical gaps or larger than outer sibling card gaps creates an inverted, inside-out visual hierarchy.

## Verification Checklist

- [ ] Verify generated spacing tokens are all divisible by `base` (`4px`), satisfy `intra * 3 <= inter < pad < outer < section`, and `--audit 13,13,10,9 --json` flags off-grid values, 1:1 ambiguity, and nesting inversion.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/law-of-proximity
