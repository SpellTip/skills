# Particle Burst (粒子迸发) — Reference Specification

- **Canonical Slug**: `particle-burst`
- **Spell No.**: `#116`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 粒子迸发 · パーティクルバースト
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/particle-burst
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/particle-burst
- **Live Markdown API**: https://spelltip.com/api/spells/particle-burst.md

## Core Insight

Swapping a cracked sprite hides where the blow landed—fire pooled sparks along the surface normal ±35° at the exact contact point.

> 中文要点：敲碎物体只换贴图显得像贴纸？在精确受击坐标沿法线 ±35° 扇形迸发对象池碎屑，一帧交代落点与力道。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Spawn directional sparks and shattering debris from the exact point where attacks hit instead of just flashing or swapping sprites.
> 打中物体时不要只是闪一下或换图，想在精确砍中的位置加上有方向感、不掉帧的碎屑火花迸发。

### Canonical Prompt Spec (After)

```text
Implement a zero-GC pooled directional Particle Burst emitter: preallocate a fixed 96-slot particle ring buffer, on collision recycle 18 slots at the exact world (contactX, contactY) point, orient initial velocities within surfaceNormal ± 35deg with 0.5x–1.35x speed variance, integrate exponential drag (exp(-3.4 * dt)) + gravity + floor bounce over randomized 200–440ms lifetimes with shrinking pixel size.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Cleave the crystal spire high, mid, and low across three strikes until it shatters.
- **CAST: OFF (Default Failure)**: The blade lands with zero sparks—only a flat grey flash and static center crack, then the crystal pops out of existence in one frame.
- **CAST: ON (With Particle Burst)**: Tumbling crystal shards, streak sparks, and dust puffs erupt from the exact blade contact point along normal ±35°, bounce across the stone floor, and shatter on hit 3 from a zero-GC 96-slot pool.

## Engineering Notes

Swapping a brick to a cracked sprite or deleting an enemy in one frame hides *where* the blow connected and what physical material shattered. A **Particle Burst** anchors short-lived debris directly at the exact world contact point `(contactX, contactY)`, firing outward along the surface reflection normal to ground the hit in space.

### Engineering Mechanics

1. Spawn `12–24` particles directly at the exact **contact coordinate `(contactX, contactY)`** rather than the entity's bounding-box center so the hit edge reads in one frame.
2. Bias emission angles within **`surfaceNormal ± 35°`** with randomized speed spread (`0.5×–1.35× baseSpeed`) so the directional cone visually encodes strike force and surface orientation.
3. Integrate exponential drag (`v *= Math.exp(-drag * dt)`), gravity, optional floor bounce, and shrinking pixel size over jittered lifetimes (**200–440ms**) so fragments settle organically instead of vanishing in lockstep.
4. Allocate exclusively from a preallocated **fixed-size Object Pool** (e.g. `96` slots recycled via ring cursor) so simultaneous combo explosions produce **zero per-burst GC allocations**.

## Symptom Triggers & Multilingual Aliases

- **EN**: particle burst, directional hit sparks, object pool particles zero gc, debris burst emitter, impact sparks game feel, collision point visual feedback
- **ZH**: 粒子迸发、震屏碎屑、受击火花、碎屑飞溅、打击感粒子、对象池粒子
