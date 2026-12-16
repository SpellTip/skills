# Two-Bone Inverse Kinematics (双骨反向动力学) — Reference Specification

- **Canonical Slug**: `two-bone-inverse-kinematics`
- **Spell No.**: `#120`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 双骨反向动力学 · 2ボーンIK（逆運動学）
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/two-bone-inverse-kinematics
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/two-bone-inverse-kinematics
- **Live Markdown API**: https://spelltip.com/api/spells/two-bone-inverse-kinematics.md

## Core Insight

Solve hip and knee angles in O(1) via the Law of Cosines from a ground-raycast foot target so legs plant solidly on stairs and slopes.

> 中文要点：以地面射线采样的落足点为目标，用余弦定理 O(1) 解析求得髋膝转角，让双腿严实踩上石阶与斜坡。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make character or spider legs plant cleanly on stairs and slopes with realistic bending knees instead of clipping into stone or floating in mid-air.
> 角色或机械步履走台阶和斜坡时脚底老是穿模或者悬空，想加上根据地面高度自动屈膝贴地的双骨骼 IK 步态。

### Canonical Prompt Spec (After)

```text
Implement analytic O(1) Two-Bone Inverse Kinematics for procedural terrain foot placement: cast downward ground rays to sample foot target T and surface slope normal, clamp hip-to-target distance d to [abs(L1 - L2) + eps, L1 + L2 - eps], solve hip angle via Law of Cosines cos(alpha) = (L1^2 + d^2 - L2^2) / (2 * L1 * d) with a consistent knee pole vector, gate alternating step arcs with zero foot-skate while planted, and adapt pelvis height + chassis pitch to the grounded feet.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Watch the Sanctuary Strider climb stairs and descend the ramp, drag its chassis up/down directly, or press Space to morph terrain.
- **CAST: OFF (Default Failure)**: Baked flat-floor walk animation glides at a fixed height—front legs stab straight through solid stone stairs while rear legs dangle in empty air.
- **CAST: ON (With Two-Bone Inverse Kinematics)**: Ground raycasts, O(1) Law of Cosines knee bends, alternating diagonal step arcs, and pelvis pitch keep all four articulated legs planted solidly with zero foot-skate.

## Engineering Notes

Baked walk cycles assume perfectly flat floors: the moment a character or creature steps onto stairs or ramps, front legs clip straight through solid stone while rear legs dangle helplessly in mid-air. **Two-Bone Inverse Kinematics** (2-Bone IK) works backward from each ground-raycast foot target to compute exact upper-leg and lower-leg joint angles in constant time.

### Engineering Mechanics

1. Cast a downward ground ray along each leg's stride column to acquire the true terrain target `T` and local surface slope normal for ankle pitch alignment.
2. Clamp reach distance strictly to **`d = clamp(|T - Hip|, |L1 - L2| + ε, L1 + L2 - ε)`** so unreachable pits never emit `NaN` or snap knees into hyper-extension.
3. Solve hip offset `α` analytically in **`O(1)`** via the **Law of Cosines**: `cos(α) = (L1² + d² - L2²) / (2 · L1 · d)`, choosing the consistent knee side with a signed **pole vector**.
4. Compensate **pelvis height and chassis pitch** toward the lowest grounded foot so downslope legs remain comfortably reachable with zero foot-skate.

## Symptom Triggers & Multilingual Aliases

- **EN**: two bone inverse kinematics, 2 bone ik law of cosines, procedural spider walk ik, feet clip into stairs, floating legs on slopes, procedural foot placement
- **ZH**: 双骨反向动力学、双骨骼 IK、程序化蜘蛛步态、脚底穿模台阶、余弦定理 IK、腿部贴地动画
