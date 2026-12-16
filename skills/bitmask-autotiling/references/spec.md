# Bitmask Autotiling (位掩码自动拼接) — Reference Specification

- **Canonical Slug**: `bitmask-autotiling`
- **Spell No.**: `#135`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 位掩码自动拼接 · ビットマスク・オートタイル
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/bitmask-autotiling
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/bitmask-autotiling
- **Live Markdown API**: https://spelltip.com/api/spells/bitmask-autotiling.md

## Core Insight

Pack 8 neighbors into one corner-gated integer bitmask to pick seamless cliffs, outer chamfers, and concave inner corners from 47 Blob tiles in O(1).

> 中文要点：将周围 8 格连通状态折叠为对角门控整数位掩码，增删方块时仅重算 3×3 邻域即可 O(1) 无缝自愈悬崖、外圆角与凹内角。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make our 2D tilemap walls automatically pick the right seamless cliff edges, rounded outer corners, and inner corners whenever blocks are placed or dug out.
> 2D 瓦片地图铺墙时每块砖之间全是网格缝，挖掉或补上一块砖后边角也接不上，想实现自动拼接的 47 块位掩码自动贴图。

### Canonical Prompt Spec (After)

```text
Implement 8-bit 47-tile Blob Bitmask Autotiling for the 2D tilemap: pack N/NE/E/SE/S/SW/W/NW occupancy into an 8-bit integer mask while gating every diagonal bit by both adjacent cardinals (e.g. NE only if N && E) to collapse 256 states into 47 canonical Blob IDs via a precomputed O(1) TILE_LUT[mask], and on any tile paint or erase recompute only the edited cell and its immediate 3x3 neighborhood.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Click or drag across the Sanctuary ruins to carve corridors or bridge stone arches while reading the live 3×3 bitmask compass & 47-tile LUT ID below.
- **CAST: OFF (Default Failure)**: Every solid cell blindly stamps the exact same static square block—harsh interior grid seams cut through walls, corners stay jagged, and bitmasks are ignored.
- **CAST: ON (With Bitmask Autotiling)**: Corner-gated 8-bit bitmasks resolve each block in O(1) across 47 canonical Blob tiles—fusing interior masonry seamlessly while healing cliff tops, 4px outer chamfers, and concave inner elbows.

## Engineering Notes

Stamping one identical square tile across a 2D map leaves ugly grid seams everywhere—and manually picking cliff caps, outer corners, and inner elbows breaks the instant a player digs or places a block mid-game. **Bitmask Autotiling** packs neighbor occupancy into a single integer bitmask and resolves the exact seamless sprite from a precomputed `TILE_LUT[mask]` in `O(1)`.

### Engineering Mechanics

1. **Choose 4-Bit (16 Tiles) vs. 8-Bit Blob (47 Tiles)**: encode orthogonal neighbors (`N=1, E=2, S=4, W=8`) for 16-tile roads/pipes, or add the 4 diagonals (`NE, SE, SW, NW`) for full cliff overhangs and concave inner corners.
2. **Gate Every Diagonal by Both Adjacent Cardinals**: count `NE` only when `N && E` are both solid (and similarly for `SE, SW, NW`). This single rule collapses `256` raw 8-bit states down to the exact **`47` canonical Blob tiles**.
3. **Zero-Branch `O(1)` Lookup Table**: map the gated mask straight through a precomputed 256-entry `TILE_LUT[mask]` array (`0..46`) instead of brittle nested `if/else` trees.
4. **Incremental `3×3` Local Recompute**: whenever a cell at `(x, y)` is painted or carved, update only that cell and its immediate `8` neighbors—even a `1024×1024` destructible cavern heals in constant microseconds.

## Symptom Triggers & Multilingual Aliases

- **EN**: bitmask autotiling, 47 tile blob autotile, 8 bit autotiling algorithm, wang tiles 2d tilemap, automatic tilemap corners, tile seams healing
- **ZH**: 位掩码自动拼接、47块自动拼接、自动贴图算法、瓦片地图自动拼接、Bitmask Autotile、洞窟瓦片接缝自愈
