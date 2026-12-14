---
name: editorial-layout
description: "Design high-craft magazine and print-monograph editorial web layouts with optimal 60–68ch reading measure, expressive display serif headings, tabular metadata eyebrows, and deliberate whitespace. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: editorial layout, magazine style, print typography, serif headline warm paper, 杂志风, 杂志排版风, 期刊排版."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "803"
  chapter: "styles"
  capability: "typography-monograph-generator"
  demo: "https://spelltip.com/en/spell/editorial-layout"
  repository: "https://github.com/SpellTip/skills"
---

# Editorial (杂志排版风 / エディトリアル)

Blog or landing page reading like dry release notes? Give it print authority with Editorial layout.

> **Capability**: Computes print-monograph reading measure (58–70ch), high-contrast serif/mono scale, drop-cap geometry, and generous reading margins in paper or dark obsidian themes.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/editorial-layout](https://spelltip.com/en/spell/editorial-layout)

## When to Use This Skill

- Long-form articles, essays, documentation, or product stories feel like cramped SaaS dashboards instead of calm, authoritative publications.
- User asks for "magazine editorial layout", "New Yorker / Kinfolk print feel", or "monograph typography".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --measure-ch 64 --base-px 18 --theme paper
node scripts/generate.mjs --measure-ch 62 --theme obsidian --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Constrain body prose strictly to `58–70ch` (ideal `62–66ch`) with generous leading (`1.62–1.75`) so eye sweep stays effortless across paragraphs.
2. Pair an expressive high-contrast serif for display headlines (`Instrument Serif`, `Newsreader`, `Playfair Display`) with crisp monospace uppercase metadata eyebrows and neutral body prose.
3. Replace boxed card clutter with thin hairline rules, asymmetrical pull-quotes, and wide breathing margins.

## Common Pitfalls to Avoid

- Stretching prose across `1200px` full-width containers (`120ch+`) destroys reading comprehension.
- Overusing decorative drop caps and italics on every paragraph creates visual noise — reserve them for opening leads and focal pull-quotes.

## Verification Checklist

- [ ] Measure average characters per line on desktop body paragraphs: sits cleanly inside `60–68ch`.
- [ ] Heading-to-body scale contrast reads clearly at a glance without relying on colored badges or heavy boxes.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/editorial-layout
