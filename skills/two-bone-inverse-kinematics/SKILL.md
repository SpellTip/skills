---
name: two-bone-inverse-kinematics
description: "Compute analytic O(1) Two-Bone Inverse Kinematics solutions via the Law of Cosines with reach clamping and pole-vector knee orientation for TS, Unity, and Godot 4. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: two bone inverse kinematics, 2 bone ik law of cosines, procedural spider walk ik, feet clip into stairs, 双骨反向动力学, 双骨骼 IK, 程序化蜘蛛步态."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "120"
  chapter: "game-feel"
  capability: "analytic-two-bone-ik-solver"
  demo: "https://spelltip.com/en/spell/two-bone-inverse-kinematics"
  repository: "https://github.com/SpellTip/skills"
---

# Two-Bone Inverse Kinematics (双骨反向动力学 / 2ボーンIK（逆運動学）)

Solve hip and knee angles in O(1) via the Law of Cosines from a ground-raycast foot target so legs plant solidly on stairs and slopes.

> **Capability**: Solves exact O(1) Law of Cosines hip/knee angles, reach clamping, and knee joint coordinates for TypeScript, Unity C#, and Godot 4.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/two-bone-inverse-kinematics](https://spelltip.com/en/spell/two-bone-inverse-kinematics)

## When to Use This Skill

- Character or creature feet clip into stairs or float above ramps during baked walk cycles.
- User asks for procedural foot placement, spider/mech leg IK, or a fast O(1) Law of Cosines 2-bone IK solver.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --l1 44 --l2 48 --dx 34 --dy 46 --pole -1 --engine ts
node scripts/generate.mjs --l1 0.45 --l2 0.48 --dx 0.32 --dy 0.50 --engine unity
node scripts/generate.mjs --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Clamp hip-to-target distance strictly inside `[abs(L1 - L2) + eps, L1 + L2 - eps]` so unreachable terrain never emits `NaN` or knee hyper-extension popping.
2. Compute hip angle analytically in `O(1)` via `cos(alpha) = clamp((L1^2 + d^2 - L2^2) / (2 * L1 * d), -1, 1)` and orient the knee consistently with a signed pole vector (`+1` or `-1`).
3. Adapt pelvis vertical offset toward the lowest grounded foot so downslope legs remain reachable with zero foot-skate.

## Common Pitfalls to Avoid

- Calling `Math.acos(...)` without clamping the Law of Cosines numerator/denominator to `[-1, 1]` throws `NaN` on floating-point rounding at full extension.
- Dividing by `rawDist` without guarding `rawDist < 1e-6` crashes when the target coincides with the hip joint.

## Verification Checklist

- [ ] Confirm `Math.hypot(kneeX - hipX, kneeY - hipY) === L1` and `Math.hypot(footX - kneeX, footY - kneeY) === L2` across stair, slope, and over-extended targets without NaN.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/two-bone-inverse-kinematics
