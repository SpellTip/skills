# Unidirectional Data Flow (单向数据流) — Reference Specification

- **Canonical Slug**: `unidirectional-data-flow`
- **Spell No.**: `#702`
- **Chapter**: CH. IV · Architecture (前端架构)
- **Aliases**: 单向数据流 · 単方向データフロー
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/unidirectional-data-flow
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/unidirectional-data-flow
- **Live Markdown API**: https://spelltip.com/api/spells/unidirectional-data-flow.md

## Core Insight

Linked slider and number box fighting each other in a loop? Tell AI to use Unidirectional Data Flow.

> 中文要点：滑块和数字框互相监听、一拖就来回互搏打架？告诉 AI 改用 Unidirectional Data Flow。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix this linked brightness slider and numeric stepper that keep fighting each other and bouncing off the target value when dragged.
> 修复这个调光滑块和数字加减框互相监听、一拖就来回拉扯跳数且停不到准确值的问题。

### Canonical Prompt Spec (After)

```text
Refactor these coupled slider, numeric stepper, and preview controls to strict Unidirectional Data Flow: lift canonical brightness state into a single owner (or pure useReducer), remove all cross-component useEffect two-way sync loops and mirrored local state, dispatch explicit user intent actions upward, clamp/normalize once inside the pure state transition, and pass read-only values downward so every control updates cleanly in one frame with zero feedback oscillation.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag the brightness slider, click ±, or press Space and trace how updates travel between the controls and light bar.
- **CAST: OFF (Default Failure)**: Two-way sibling hooks echo back and forth, yanking the slider thumb and settling off the intended value.
- **CAST: ON (With Unidirectional Data Flow)**: Intent flows strictly upward to one state owner and renders cleanly downward—zero echo loops, exact landing.

## Engineering Notes

When a brightness slider writes into a numeric stepper via an effect, and the stepper's change handler rounds and echoes a value straight back into the slider, sibling controls spiral into a **two-way feedback storm** — yanking the thumb backward mid-drag and settling off-target. **Unidirectional Data Flow** breaks the cycle into one closed acyclic loop: controls only emit intent upward, one owner updates state, and read-only values flow strictly downward.

### Engineering Mechanics

1. Lift shared state (`brightness`) to the lowest common owner (or a pure `useReducer` / store) and pass **read-only values down** alongside **explicit intent callbacks** (`onChangeBrightness`).
2. Delete every cross-component `useEffect` sync bridge that copies props into mirrored local state and writes back to siblings — sibling controls must never mutate each other directly.
3. Compute clamping, rounding, and coupled derivations inside a single pure transition `(state, action) => nextState` so every update settles in one deterministic pass with zero echo callbacks.
4. Render the lamp preview, slider thumb, and numeric stepper from the exact same committed snapshot so all controls land on the user's target in the same frame.

## Symptom Triggers & Multilingual Aliases

- **EN**: unidirectional data flow, one-way data flow, two-way binding feedback loop, slider fighting input, useEffect sync loop, action store view, ping-pong state, acyclic state flow
- **ZH**: 单向数据流、双向绑定互搏、滑块和输入框打架、组件互相监听死循环、状态来回跳数、状态回环、Action Store View
