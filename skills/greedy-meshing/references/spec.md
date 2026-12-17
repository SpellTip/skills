# Greedy Meshing (贪婪网格合并) — Reference Specification

- **Canonical Slug**: `greedy-meshing`
- **Spell No.**: `#138`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 贪婪网格合并 · グリーディメッシング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/greedy-meshing
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/greedy-meshing
- **Live Markdown API**: https://spelltip.com/api/spells/greedy-meshing.md

## Core Insight

Cut voxel chunk triangle counts by 80–90% by merging coplanar same-material faces into maximal w × h quads—Greedy Meshing.

> 中文要点：体素地形动辄上万个冗余微三角把 GPU 拖垮？沿三轴切片将同材质共面块合并为最大 w × h 矩形——Greedy Meshing，面数直降 80–90%。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Optimize our voxel chunk mesh generator so large flat floors and walls stop creating thousands of tiny triangles and lagging the GPU.
> 帮我优化体素区块的网格生成代码，现在大面积平墙和地面生成了太多 1×1 小三角形导致帧率很低。

### Canonical Prompt Spec (After)

```text
Optimize voxel chunk geometry with 6-axis Greedy Meshing: sweep all 3 axes (d = 0, 1, 2 with cyclic orthogonal axes u, v) slice-by-slice, build a signed visibility mask (+material for +d exposed faces, -material for -d exposed faces, 0 for interior/air) so opposing normals and different materials never merge, greedily expand maximal w × h rectangles while zeroing consumed mask cells, preserve outward CCW winding order when flipping -d faces, and tile textures across merged quads using per-quad UV span (w, h) sampled via fract() or a Texture2DArray to prevent atlas bleeding.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Orbit the architectural voxel specimen, toggle Wireframe to inspect triangle density, and hover rectangles in the 2D Slice Merge panel.
- **CAST: OFF (Default Failure)**: Naive exposed-face culling emits an isolated 1×1 quad (2 triangles) per exposed voxel face—600–850+ tiny quads and 1,200–1,700+ jagged triangles across flat walls.
- **CAST: ON (With Greedy Meshing)**: 6-axis Greedy Meshing collapses identical-material signed mask spans into maximal w × h quads, slashing geometry by 85–91% (e.g. 848 → 124 quads) with zero silhouette loss.

## Engineering Notes

Even after hidden-face culling deletes interior cube walls, rendering every exposed voxel face as an individual `1×1` quad floods the GPU with thousands of redundant vertices and tiny sliver triangles across flat walls, floors, and cliffs. **Greedy Meshing** (popularized by Mikola Lysenko on 0fps.net) sweeps each 2D slice across all 3 axes and greedily merges adjacent same-material, same-normal faces into maximal `w × h` rectangles—cutting quad and triangle counts by **80–90%** with pixel-identical silhouettes.

### Engineering Mechanics

1. **6-Axis Slice Sweep & Signed Visibility Mask**: iterate axis `d ∈ {0, 1, 2}` with cyclic orthogonal axes `(u, v) = ((d + 1) % 3, (d + 2) % 3)`. For each plane between voxel `a` and neighbor `b`, write `0` if both are solid or air, **`+a`** for an exposed `+d` face, and **`-b`** for an exposed `-d` face—the sign strictly prevents opposing normals from ever merging across thin walls.
2. **Maximal `w × h` Rectangle Expansion**: scan the 2D `mask[u][v]` row-by-row; at the first non-zero cell `c`, stretch width `w` while `mask[i + w] === c`, then stretch height `h` while every cell across row `j + h` in `[i, i + w)` matches `c`. Emit one merged quad and zero out the `[w × h]` block.
3. **Preserve Outward Winding Order**: cyclic `(d, u, v)` guarantees `e_u × e_v = +e_d`, so `+c` faces emit CCW triangles `[p0, p0 + du, p0 + du + dv, p0 + dv]` while `-c` faces swap spanning edges (`[p0, p0 + dv, p0 + du + dv, p0 + du]`) so hardware back-face culling never turns walls inside-out.
4. **Tile Textures Without Atlas Bleeding**: a merged `6×3` quad cannot linearly interpolate across a packed sprite atlas cell without sampling neighbor tiles. Assign raw UV extents `(0..w, 0..h)` and wrap inside the fragment shader via `fract(uv)` into a `Texture2DArray` (or custom sub-rect shader), and include baked AO/light bits in the mask key if vertex AO varies per face.

## Symptom Triggers & Multilingual Aliases

- **EN**: greedy meshing, voxel mesh optimization, minecraft chunk meshing, merge coplanar voxel faces, voxel triangle count too high, 6 axis voxel mesher, 0fps greedy meshing, voxel face culling
- **ZH**: 贪婪网格合并、贪心网格、体素网格优化、我的世界区块网格、体素面合并、体素三角形太多卡顿、体素面剔除、greedy meshing
