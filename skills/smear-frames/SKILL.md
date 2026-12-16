---
name: smear-frames
description: "Generate crisp procedural Smear Frames (bridged tapered crescent ribbons) for ultra-fast weapon swings across TS Canvas, Unity, and Godot 4. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: smear frames, sword slash arc smear, fast swing looks like teleport, sakuga motion smear animation, 涂抹残影帧, 动态涂抹帧, 剑气刀光弧形."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "119"
  chapter: "game-feel"
  capability: "procedural-crescent-smear-mesh-solver"
  demo: "https://spelltip.com/en/spell/smear-frames"
  repository: "https://github.com/SpellTip/skills"
---

# Smear Frames (涂抹残影帧 / スメアフレーム)

Bridge 150° single-frame weapon leaps with a crisp 1–2 frame tapered crescent silhouette—fluid blade speed without muddy motion blur.

> **Capability**: Computes procedural 1–2 frame polar crescent smear ribbon vertices and angular-velocity triggers for TypeScript Canvas, Unity C#, and Godot 4.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/smear-frames](https://spelltip.com/en/spell/smear-frames)

## When to Use This Skill

- User reports fast sword slashes, punches, or swings looking like they teleported between windup and follow-through frames.
- User wants sakuga / Hollow Knight / Dead Cells style tapered crescent slash smears instead of muddy post-process motion blur.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --sweep-deg 160 --frames 2 --inner-r 34 --outer-r 104 --engine ts
node scripts/generate.mjs --sweep-deg 172 --frames 2 --engine unity
node scripts/generate.mjs --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Trigger smear geometry only when single-step angular sweep exceeds `|Δθ| >= 45°` (or tip displacement exceeds weapon width).
2. Construct a continuous bridged polar crescent from `prevAngle → currAngle` with a solid white-hot leading edge and sharply pinched trailing horn rather than stamping disconnected ghost copies.
3. Restrict smear rendering strictly to `1–2` peak-velocity frames (`~40–85ms`), snapping cleanly back to the rigid weapon silhouette immediately on deceleration.

## Common Pitfalls to Avoid

- Using full-screen post-process motion blur turns crisp 2D sprites and pixel art into grey mush without conveying cut direction.
- Holding smear arcs across `4+` frames makes heavy blades feel rubbery and sluggish instead of razor-fast.

## Verification Checklist

- [ ] Inspect a `160°` cleave at `0.18×` slow-motion: exactly 2 peak-velocity frames render a tapered leading-to-trailing crescent bridging windup to follow-through, followed by immediate crisp rigid snap-back.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/smear-frames
