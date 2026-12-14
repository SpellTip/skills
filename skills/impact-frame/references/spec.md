# Impact Frame (冲击帧) — Reference Specification

- **Canonical Slug**: `impact-frame`
- **Spell No.**: `#111`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 冲击帧 · インパクトフレーム
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/impact-frame
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/impact-frame
- **Live Markdown API**: https://spelltip.com/api/spells/impact-frame.md

## Core Insight

That blinding 2-frame black-and-white flash on anime crits and parries? Tell AI to add an Impact Frame.

> 中文要点：大招暴击和完美弹反时那一刹那的黑白反色闪帧？跟 AI 直接喊出它的名字：Impact Frame。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make heavy finisher hits and parries look way more explosive like an anime slash flash.
> 重击和大招打中时看着不够狠，缺少那种漫画黑白闪一下的瞬间爆发冲击感。

### Canonical Prompt Spec (After)

```text
Add a 1–2 frame Impact Frame (16–33ms) on heavy crits and parries: immediately prior to releasing hitstop recoil, switch the world render pass to a 2-tone inverted silhouette shader (#E6E2D3 ground, #10100F silhouettes) with radial speed lines centered on (impactX, impactY), exclude HUD layers from inversion, enforce a 400ms cooldown, and gate behind a reducedFlash accessibility preference.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Trigger a greatsword cleave on a dummy and step slowly through the four frames around contact.
- **CAST: OFF (Default Failure)**: Only a tiny white spark appears at the blade edge while background and silhouettes stay unchanged before recoil starts.
- **CAST: ON (With Impact Frame)**: 1–2 high-contrast inverted frames flash before recoil — bone-white ground (#E6E2D3), charcoal silhouettes (#10100F), and radial speed lines — then snap back as the target recoils.

## Engineering Notes

A tiny white spark at the blade tip barely registers during a climactic parry or greatsword cleave. Borrowed directly from hand-drawn anime (*sakuga*) and fighting games, an **Impact Frame** momentarily strips the entire scene down to stark 2-tone inverted silhouettes and radial focus lines for **1–2 frames** right before recoil releases — tricking the visual cortex into perceiving blinding power.

### Engineering Mechanics

1. Reserve impact frames strictly for **high-leverage moments** (heavy finishers, critical hits, perfect parries) with a short `1–2 frame` duration (**16–33ms** at 60fps) so the effect stays electrifying instead of exhausting.
2. Render a full-stage 2-tone inversion pass — e.g. bone-white canvas (`#E6E2D3`) paired with razor-sharp charcoal silhouettes (`#10100F`) and radial action lines converging on `(impactX, impactY)`.
3. Exclude HUD elements, damage counters, and status bars from the inversion shader layer so critical UI never flickers illegibly.
4. Pair inside the final 1–2 frames of **Hitstop** right before knockback releases, and provide a `reducedFlash` accessibility toggle that dims contrast swap to a subtle rim highlight.

## Symptom Triggers & Multilingual Aliases

- **EN**: anime slash impact flash, heavy attack lacks punch, black and white crit frame, sakuga impact frame, finisher burst silhouette, high contrast hit flash
- **ZH**: 冲击帧、重击看着不够狠、大招命中缺瞬间爆发、打击帧没有漫画闪白感、黑白闪帧、反色冲击
