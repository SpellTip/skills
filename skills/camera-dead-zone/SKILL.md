---
name: camera-dead-zone
description: "Stop nauseating 1:1 camera locking on micro-steps and short hops by implementing a framed Camera Dead Zone with smooth directional look-ahead and framerate-independent damping. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: camera dead zone, camera twitches on tiny steps, background shakes when turning, camera deadzone box, 镜头死区, 微调走位镜头也晃, 原地转身背景乱晃."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "121"
  chapter: "game-feel"
  capability: "camera-controller-generator"
  demo: "https://spelltip.com/en/spell/camera-dead-zone"
  repository: "https://github.com/SpellTip/skills"
---

# Camera Dead Zone (镜头死区 / カメラデッドゾーン)

Why Hollow Knight’s camera stays rock-steady when you turn around or micro-step—an invisible Camera Dead Zone.

> **Capability**: Generates 2D platformer Camera Dead-Zone + directional look-ahead + framerate-independent exponential smoothing (1 - exp(-λ·dt)) for TS, Unity, and Godot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/camera-dead-zone](https://spelltip.com/en/spell/camera-dead-zone)

## When to Use This Skill

- Camera rigidly tracks every 1-pixel nudge and small hop, making the whole level shake.
- Players cannot see hazards ahead when running fast because the character stays glued to exact screen center.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --deadzone-w 120 --deadzone-h 80 --lookahead 64 --lambda 8
node scripts/generate.mjs --engine unity --deadzone-w 3.0 --deadzone-h 2.0 --lookahead 1.8
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Only shift camera target when the player exits the central dead-zone box (`±deadzoneW/2`, `±deadzoneH/2`) so micro-adjustments and short hops leave the world rock-steady.
2. Use framerate-independent exponential smoothing `t = 1 - Math.exp(-lambda * dt)` — NEVER `lerp(cam, target, 0.1)`, which behaves completely differently at 60Hz vs 144Hz.
3. Add damped horizontal look-ahead offset (`facing * lookahead`) and clamp final camera bounds to level edges.

## Common Pitfalls to Avoid

- Snapping look-ahead instantly when the player flips direction causes violent camera whip-pans — damp look-ahead smoothly or require sustained movement distance before flipping.
- Using an overly large vertical dead-zone during fast downward falls lets the player drop off the bottom edge before the camera reacts.

## Verification Checklist

- [ ] Pace left/right by 20px inside the dead zone: background stays completely still.
- [ ] Run at 60fps and 144fps: camera catch-up timing feels identical.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/camera-dead-zone
