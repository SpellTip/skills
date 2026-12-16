# Apex Hang (顶点滞空) — Reference Specification

- **Canonical Slug**: `apex-hang`
- **Spell No.**: `#104`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 顶点滞空 · 頂点滞空（エイペックスハング）
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/apex-hang
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/apex-hang
- **Live Markdown API**: https://spelltip.com/api/spells/apex-hang.md

## Core Insight

Cut gravity solely inside the near-zero vertical velocity band—extra airtime at the jump crest, followed by a crisp heavy fast-fall.

> 中文要点：仅在竖直速度趋近零的抛物线顶点区降低重力，多给半拍丝滑空中微调，随后切回高速重下落确保干脆利落。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Give the player extra hang time and tighter air steering right at the peak of a jump without making the entire jump feel floaty.
> 平台跳跃到最高点时一掠而过、空中微调根本来不及，想在顶点多留半拍可控滞空，但下落依然干脆不发飘。

### Canonical Prompt Spec (After)

```text
Implement Apex Hang jump physics: define isAtApex = !isGrounded && Math.abs(vy) < apexThreshold (e.g. 82 px/s); inside isAtApex multiply gravity by 0.38 and boost horizontal air speed/acceleration by 1.24x for crisp mid-air alignment; once vy >= apexThreshold downward, apply fallGravityScale = 1.48 so landings snap crisply with zero moon-gravity floatiness.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Watch equal-time 34ms breadcrumbs across the chasm leap, or steer left/right mid-air while watching the 3-phase gravity strip below.
- **CAST: OFF (Default Failure)**: Constant 1.0g gravity forms a sharp pointy parabola—only 1–2 rushed dots pass the peak, missing the apex relic and falling short into the chasm.
- **CAST: ON (With Apex Hang)**: Inside |vy| < 82 px/s, gravity drops to 0.38g with a 1.24× air boost—golden breadcrumbs cluster into a steerable crest plateau, snag the relic, and snap onto the far cliff at 1.48g.

## Engineering Notes

Pure constant-gravity parabolas whip a character over the peak of a jump in an instant, leaving almost zero reaction window to nudge landing alignment or snag an aerial target. **Apex Hang** (anti-gravity apex) temporarily softens gravity exclusively while `|vy| < threshold`, turning the crest into a steerable floating plateau without making the jump feel moon-floaty.

### Engineering Mechanics

1. Detect the narrow apex velocity band: **`isAtApex = !isGrounded && Math.abs(vy) < apexThreshold`** (typically **50–90 px/s**).
2. Scale gravity down to **`gravity * 0.38–0.55`** only inside `isAtApex`, visibly clustering equal-time trajectory frames across the jump crest.
3. Boost horizontal air acceleration and max air speed by **`1.15×–1.25×`** inside the apex band so mid-air corrections feel razor-responsive.
4. Once `vy >= apexThreshold` downward, immediately switch to a heavier **`fallGravityScale` (`1.35×–1.55×`)** so the landing snaps down with satisfying weight.

## Symptom Triggers & Multilingual Aliases

- **EN**: apex hang, anti gravity apex jump, celeste jump physics, jump peak passes too fast, hang time at jump crest, platformer air control
- **ZH**: 顶点滞空、顶点减重、蔚蓝跳跃手感、跳跃最高点太快、空中微调手感、平台跳跃抛物线
