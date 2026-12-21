---
name: saas-3d-camera-pan
description: "Stage Remotion SaaS product demos (Linear / Framer launch style) with mathematically anchored 3D perspective push-ins, Bezier cursor click ripples, and 35% spotlight dimming. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: saas launch video, 3d camera pan, linear style demo, framer launch video, 产品演示视频, SaaS宣传片, Linear风格."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "902"
  chapter: "video"
  capability: "remotion-camera-rig-keyframe-solver"
  demo: "https://spelltip.com/en/spell/saas-3d-camera-pan"
  repository: "https://github.com/SpellTip/skills"
---

# SaaS 3D Camera Pan (产品界面 3D 运镜 / SaaS 3D カメラパン)

Flat screen recordings feel like a manual? Stage UI inside a tilted 3D viewport with Bezier cursor cues and spotlight camera push-ins.

> **Capability**: Solves exact Remotion 3D camera-rig translateX/translateY focus compensation, safe-margin bounds, and cubic-Bezier virtual cursor paths for zoomed SaaS UI demos.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/saas-3d-camera-pan](https://spelltip.com/en/spell/saas-3d-camera-pan)

## When to Use This Skill

- User asks for "Linear / Framer style SaaS product demo video in Remotion", "3D tilted UI camera zoom", or "virtual cursor clicking a button with spotlight focus".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --width 1920 --height 1080 --focus 1340,680 --zoom 1.45 --fps 30
node scripts/generate.mjs --width 1280 --height 720 --focus 920,460 --zoom 1.5 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. When scaling a UI frame by Z around its center, you MUST compensate translation by `tx = (W/2 - focusX) * (Z - 1)` and `ty = (H/2 - focusY) * (Z - 1)` (clamped to viewport edges) so the clicked control never drifts off-screen.
2. Keep 3D perspective tilt restrained (`rotateX: 8..16deg`, `rotateY: -12..12deg`) with `perspective(1200px)` so UI copy stays legible.
3. Dim non-focal regions to 0.35 opacity during close-ups to guarantee a single unmistakable focal anchor.

## Common Pitfalls to Avoid

- Zooming toward the canvas center instead of solving focus-point translation crops out buttons placed in sidebars or bottom corners.
- Using linear interpolation on camera push-ins feels robotic — always drive zoom and tilt with damped springs or cubic ease-out.

## Verification Checklist

- [ ] At peak zoom frame, the target `(focusX, focusY)` lands inside the central safe-title box with zero edge clipping.
- [ ] Unfocused UI chrome dims cleanly to 35% opacity while the hero control retains 100% contrast.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/saas-3d-camera-pan
