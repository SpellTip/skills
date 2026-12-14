---
name: squash-and-stretch
description: "Give jumps, landings, UI buttons, and bounces lifelike physical elasticity using constant-volume Squash & Stretch (sx · sy = 1) anchored at the contact edge. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: squash and stretch, bouncing box feels like rigid brick, landing has no weight, volume preserving deformation, 挤压与拉伸, 方块像砖头, 落地没有重量."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "117"
  chapter: "game-feel"
  capability: "volume-preserving-deformation-solver"
  demo: "https://spelltip.com/en/spell/squash-and-stretch"
  repository: "https://github.com/SpellTip/skills"
---

# Squash & Stretch (挤压与拉伸 / スクワッシュ＆ストレッチ)

Same bouncing box—lifeless brick vs. Disney charm. The secret is area-preserving Squash & Stretch.

> **Capability**: Solves exact constant-volume/area Squash & Stretch transforms (sx·sy = 1 in 2D, sx·sy·sz = 1 in 3D) anchored at the contact pivot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/squash-and-stretch](https://spelltip.com/en/spell/squash-and-stretch)

## When to Use This Skill

- Jumping characters, bouncing balls, or elastic UI pills scale uniformly or feel like rigid bricks on impact.
- User asks for "Disney squash and stretch", "volume-preserving bounce", or "juicy landing deformation".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --intensity 0.28 --mode 2d --engine ts
node scripts/generate.mjs --intensity 0.25 --mode 3d --engine unity
node scripts/generate.mjs --intensity 0.22 --engine css --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Strictly preserve area/volume: in 2D set `sx = 1 / sy` (`sx * sy = 1`); in 3D set `sx = sz = 1 / sqrt(sy)` (`sx * sy * sz = 1`).
2. Anchor `transform-origin` / sprite pivot at the contact point (`bottom center` for floor landings, `top center` for ceiling bonks) so feet never float or sink through the ground during deformation.
3. Recover toward `(1, 1)` smoothly via framerate-independent exponential decay or critically damped spring.

## Common Pitfalls to Avoid

- Scaling only `scaleY` without compensating `scaleX` makes sprites visibly shrink or bloat in mass.
- Using center pivot (`50% 50%`) on a grounded character lifts their feet off the floor when squashing.

## Verification Checklist

- [ ] Verify `scaleX * scaleY === 1.0` (within 0.001) across every peak squash and stretch state.
- [ ] Feet remain planted cleanly on the floor line throughout the landing squash.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/squash-and-stretch
