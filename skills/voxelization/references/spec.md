# Voxelization (体素化) — Reference Specification

- **Canonical Slug**: `voxelization`
- **Spell No.**: `#140`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 体素化 · ボクセル化
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/voxelization
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/voxelization
- **Live Markdown API**: https://spelltip.com/api/spells/voxelization.md

## Core Insight

2D stacked layers tearing at low angles and burning GPU draw calls? Tell AI to bake them with Voxelization.

> 中文要点：2D 切片堆叠不仅侧看露缝，还白白消耗十几倍绘制开销？告诉 AI 做体素化（Voxelization），烘焙成单一立体 3D 网格。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Convert this stacked 2D pixel slice sprite into a single baked 3D voxel mesh so it has solid 3D walls with zero tilt gaps, real 3D lighting, hidden interior faces removed, and renders in 1 draw call instead of 12 stacked layers.
> 把这套由十几层 2D 切片堆叠出来的模型体素化烘焙成一个完整的 3D 体素网格，消除低角度侧看露缝，自动剔除内部看不见的废面，把十几次绘制压缩成 1 次绘制，并加上立体 3D 光影和车灯发光效果。

### Canonical Prompt Spec (After)

```text
Bake 2D stacked pixel slices (or 3D shapes) into a single runtime 3D voxel mesh via Voxelization: load each horizontal 2D slice into a packed 3D occupancy grid (Uint8Array[y * sz * sx + z * sx + x]), extrude every occupied cell into a unit 3D voxel cube with true 6-axis face normals, cull all hidden interior faces shared by two adjacent solid neighbors (~80%–90% faces removed), optionally greedy-merge coplanar same-material quads, and upload as 1 static vertex buffer — collapsing N per-layer draw calls and 4×–7× stacked overdraw into 1 draw call with zero low-angle slice gaps and real 3D lighting.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Toggle CAST OFF/ON to compare 12 flat 2D stacked slices against a single baked 3D voxel mesh, click LOW CAM to expose slice gaps, and press Space / X-RAY to inspect buried overdraw vs. culled hollow interior.
- **CAST: OFF (Default Failure)**: Raw 2D stacked horizontal slice cards with visible gaps between layers, dull unlit cardboard shading, 12–14 draw calls, and 4×–7× buried overdraw.
- **CAST: ON (With Voxelization)**: A single sculpted 3D voxel mesh with watertight side walls, 3D directional lighting, glowing emissive lamps, grounded contact shadow, ~85% hidden interior faces culled, and just 1 draw call (-92%).

## Engineering Notes

Stacking 12–14 flat 2D pixel layers (like Sprite Stacking) creates a clever pseudo-3D illusion from high angles, but pays a steep runtime tax: **12+ separate draw calls**, **4×–7× buried pixel overdraw**, flat cardboard lighting, and **visible air gaps** the moment the camera drops low. **Voxelization** bakes those flat 2D slices into a **single watertight 3D voxel mesh** — extruding real 3D side walls, culling 80%–90% of hidden interior faces, unlocking directional 3D lighting and shadows, and collapsing runtime cost down to **1 draw call**.

### Engineering Mechanics

1. **Load Slices Into a 3D Voxel Grid**: pack every horizontal 2D pixel layer into a compact 3D occupancy buffer (`Uint8Array[y * sz * sx + z * sx + x]`) where each non-empty pixel becomes a real 3D unit cube (`voxel`).
2. **Extrude 3D Walls & Cull Hidden Interior Faces**: check all 6 neighbors (`±X, ±Y, ±Z`) of every occupied voxel and emit quads **only** where an adjacent cell is empty — sealing every low-angle gap while deleting ~85% of invisible internal faces.
3. **Bake Into 1 Static Mesh (Optional Greedy Merge)**: combine all exposed voxel faces (and optionally merge coplanar same-material neighbors via **Greedy Meshing**) into one GPU vertex buffer — turning `12–14` slice draws and `6×` overdraw into **1 draw call (`-92%`)** and **`1.0×` overdraw**.
4. **Unlock True 3D Lighting & Emissive Craft**: because every face carries a crisp axis-aligned 3D normal, real directional lighting, ambient occlusion, grounded contact shadows, and glowing emissives work out of the box at any camera angle.

## Symptom Triggers & Multilingual Aliases

- **EN**: voxelization, 2d slices to 3d voxel, sprite stack to 3d mesh, reduce draw calls, eliminate overdraw, hidden face culling, voxel baking, 3d voxel mesh
- **ZH**: 体素化、2D切片转3D体素、精灵堆叠优化、降低DrawCall、消除过度绘制、隐藏面剔除、体素烘焙、voxelization
