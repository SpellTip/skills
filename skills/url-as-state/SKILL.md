---
name: url-as-state
description: "Persist filters, search queries, tabs, pagination, and sort order directly in the URL with schema-validated codecs, default omission, and clean browser Back/Forward history. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: url as state, url query params, search params state, filter resets on refresh, URL 即状态, URL状态, 刷新后筛选丢失."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "705"
  chapter: "architecture"
  capability: "schema-codec-generator"
  demo: "https://spelltip.com/en/spell/url-as-state"
  repository: "https://github.com/SpellTip/skills"
---

# URL as State (URL 即状态 / URLステート)

Hit refresh and every filter and page number resets to zero? Tell AI to treat URL as State.

> **Capability**: Compiles a concise field schema into a type-safe URLSearchParams parser/serializer with default-omission, validation, and pushState/replaceState policies.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/url-as-state](https://spelltip.com/en/spell/url-as-state)

## When to Use This Skill

- Refreshing the page or sharing a link resets search filters, active tabs, sort order, or selected pagination.
- User asks for "shareable filter URLs", "preserve state on reload", or "URL as single source of truth".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --schema "q:string,page:number=1,tags:string[],sort:enum(new|top)=new"
node scripts/generate.mjs --schema "tab:enum(overview|specs)=overview,drawer:boolean=false" --framework react
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Parse, clamp, and validate every URL parameter against strict defaults so malformed or hand-edited URLs never throw or produce `NaN`.
2. Omit parameters equal to their default values when serializing so canonical URLs stay clean and readable.
3. Use `history.replaceState` for high-frequency edits (typing search queries, dragging sliders) and `history.pushState` for discrete navigation commits (tab switch, pagination) so the Back button stays meaningful.

## Common Pitfalls to Avoid

- Mirroring URL parameters into separate `useState` without listening to `popstate` breaks browser Back/Forward navigation.
- Pushing a new history entry on every keystroke forces users to press Back 15 times to leave the search page.

## Verification Checklist

- [ ] Apply filters, copy URL into a fresh incognito tab: exact same view renders on first paint.
- [ ] Edit `?page=abc` manually in the address bar: safely falls back to `page = 1` with zero console errors.
- [ ] Press Browser Back/Forward after switching tabs: UI updates immediately without full reload.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/url-as-state
