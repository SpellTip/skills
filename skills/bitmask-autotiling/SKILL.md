---
name: bitmask-autotiling
description: "Generate zero-branch O(1) 4-bit (16-tile) or corner-gated 8-bit Blob (47-tile) Bitmask Autotiling LUTs and incremental 3x3 map updaters across TypeScript, Unity C#, and Godot 4. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: bitmask autotiling, 47 tile blob autotile, 8 bit autotiling algorithm, wang tiles 2d tilemap, 位掩码自动拼接, 47块自动拼接, 自动贴图算法."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "135"
  chapter: "game-feel"
  capability: "bitmask-autotile-lut-generator"
  demo: "https://spelltip.com/en/spell/bitmask-autotiling"
  repository: "https://github.com/SpellTip/skills"
---

# Bitmask Autotiling (位掩码自动拼接 / ビットマスク・オートタイル)

Pack 8 neighbors into one corner-gated integer bitmask to pick seamless cliffs, outer chamfers, and concave inner corners from 47 Blob tiles in O(1).

> **Capability**: Generates exact 4-bit (16-tile) or corner-gated 8-bit Blob (47-tile) O(1) TILE_LUT lookup tables and incremental 3x3 neighborhood updaters for TS, Unity C# (Y-up), and Godot 4.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/bitmask-autotiling](https://spelltip.com/en/spell/bitmask-autotiling)

## When to Use This Skill

- 2D tilemap walls show harsh grid seams between adjacent blocks, or digging/placing a tile leaves broken corners and dead-end stubs.
- User asks for 47-tile Blob autotiling, 4-bit 16-tile road bitmask, Wang tile LUT, or automatic tilemap corner matching.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --mode 8bit --engine ts
node scripts/generate.mjs --mode 4bit --engine unity
node scripts/generate.mjs --mode 8bit --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. For 8-bit Blob autotiling, gate every diagonal bit by both adjacent cardinal bits (`NE` only when `N && E`, `SE` when `S && E`, `SW` when `S && W`, `NW` when `N && W`) so 256 raw bitmasks collapse to exactly `47` canonical Blob tile IDs (`0..46`).
2. Resolve tile indices in `O(1)` via a precomputed static `TILE_LUT[mask]` array instead of nested `if/else` chains.
3. On any paint/carve mutation at `(x, y)`, recompute only the edited cell and its immediate `3×3` neighbors (or `5`-cell cross for `4bit`).
4. Respect grid Y-axis polarity: Y-down (`N = y - 1`) in Canvas/Godot 2D and Y-up (`N = y + 1`) in Unity `Tilemap` `Vector3Int`.

## Common Pitfalls to Avoid

- Including diagonal bits without checking both adjacent cardinal bits produces 256 disparate bitmasks instead of the 47 canonical Blob tiles, breaking sprite sheet indices.
- Re-scanning the entire tilemap on every brush stroke wastes CPU on large maps instead of updating only the `3×3` local neighborhood.

## Verification Checklist

- [ ] Verify `--mode 8bit --json` reports `canonicalTileCount: 47` with dense IDs `0..46` and `--mode 4bit --json` reports `canonicalTileCount: 16` with dense IDs `0..15`.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/bitmask-autotiling
