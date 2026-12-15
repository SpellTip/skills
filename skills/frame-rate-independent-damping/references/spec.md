# Frame-Rate-Independent Damping (帧率无关指数阻尼) — Reference Specification

- **Canonical Slug**: `frame-rate-independent-damping`
- **Spell No.**: `#137`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 帧率无关指数阻尼 · フレームレート独立指数減衰
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/frame-rate-independent-damping
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/frame-rate-independent-damping
- **Live Markdown API**: https://spelltip.com/api/spells/frame-rate-independent-damping.md

## Core Insight

Camera smoothing feeling 2.4× faster on 144Hz monitors than 60Hz? Replace lerp(a, b, 0.1) with 1 - exp(-λ · dt).

> 中文要点：相机平滑在 144Hz 屏幕上比 60Hz 快出一大截？把 lerp(a, b, 0.1) 换成 1 - exp(-λ · dt) 彻底消除帧率漂移。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix our smooth camera follow lerp so it moves at the exact same speed on 30 FPS, 60 FPS, and 144Hz monitors.
> 修一下平滑跟随的 lerp 阻尼公式，让它在 30Hz、60Hz 和 144Hz 显示器上的移动速度完全一致。

### Canonical Prompt Spec (After)

```text
Replace frame-rate-dependent lerp(a, b, alpha) with Frame-Rate-Independent Exponential Damping: compute factor = 1 - Math.exp(-lambda * dt) (where lambda = Math.LN2 / halfLifeSec) and update current += (target - current) * factor so 30, 60, 120, and 144 FPS trajectories converge identically and stay strictly bounded inside [0, 1) even on frame hitches.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Race three identical followers simulated at 30 FPS, 60 FPS, and 144 FPS toward the same target.
- **CAST: OFF (Default Failure)**: Fixed lerp(a, b, 0.12) lets the 144 FPS runner snap to the finish line while the 30 FPS runner is still halfway across.
- **CAST: ON (With Frame-Rate-Independent Damping)**: 1 - exp(-λ · dt) locks all three refresh rates into one synchronized column with ~0% drift from launch to arrival.

## Engineering Notes

Writing `pos = lerp(pos, target, 0.12)` (or even `lerp(pos, target, speed * dt)`) inside a render loop is one of game dev's most infamous bugs: at 144 FPS the fixed fraction runs 4.8× more often per second than at 30 FPS, causing cameras, UI indicators, and character turns to behave completely differently across displays—and exploding into instability when `speed * dt > 1`. **Frame-Rate-Independent Damping** uses exact exponential decay `1 - exp(-λ · dt)` so trajectories match down to the millisecond at any refresh rate.

### Engineering Mechanics

1. Replace fixed-alpha smoothing with the analytical continuous solution: **`t = 1 - Math.exp(-lambda * dt)`** and update `current = lerp(current, target, t)`.
2. Interpret `lambda` intuitively via half-life: **`lambda = Math.LN2 / halfLifeSeconds`** (e.g. `halfLife = 0.08s` → `lambda ≈ 8.66`, reaching 99% of target in `~0.53s` regardless of 30/60/120/144/240 FPS).
3. Unlike `speed * dt`, `1 - exp(-λ · dt)` is mathematically bounded inside `[0, 1)` for every positive `dt`, making overshoot or NaN explosion impossible even after a 500ms frame hitch.
4. Clamp `dt = Math.min(dt, 0.1)` on tab-resume spikes and apply the exact same formula across JavaScript/TypeScript, Unity C# (`Mathf.Exp`), and Godot GDScript (`exp`).

## Symptom Triggers & Multilingual Aliases

- **EN**: frame rate independent lerp, lerp smoothing delta time, 1 - exp(-lambda * dt), freya holmer lerp smoothing, unity damp lerp fps independent, exponential decay smoothing
- **ZH**: 帧率无关阻尼、帧率无关 lerp、144Hz 物理变快、指数衰减平滑、deltaTime 插值公式、Unity 相机平滑帧率
