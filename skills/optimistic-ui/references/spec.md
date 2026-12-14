# Optimistic UI (乐观更新) — Reference Specification

- **Canonical Slug**: `optimistic-ui`
- **Spell No.**: `#031`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 乐观更新 · 楽観的UI
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/optimistic-ui
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/optimistic-ui
- **Live Markdown API**: https://spelltip.com/api/spells/optimistic-ui.md

## Core Insight

How Linear and X make likes feel instant on slow Wi-Fi—update in 0ms, roll back only on error: Optimistic UI.

> 中文要点：为什么顶级应用的点赞在弱网下也像 0ms 秒亮？先更新再后台同步，这叫 Optimistic UI。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the bookmark and star buttons respond immediately without waiting for the API.
> 让收藏和点赞按钮一点就立刻亮起来，不要一直等接口返回。

### Canonical Prompt Spec (After)

```text
Implement Optimistic UI for this mutation: separate committedServerState from optimisticState, flip the UI immediately in 0ms on click with a monotonic per-item request sequence ID to ignore stale out-of-order responses, show subtle non-blocking sync state, and automatically roll back to committedServerState with an inline error notice if the API returns 4xx/5xx.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Click Like or Bookmark over a 600ms network round-trip, including a simulated failure.
- **CAST: OFF (Default Failure)**: The button freezes behind a spinner until the server replies, making every light toggle feel sluggish.
- **CAST: ON (With Optimistic UI)**: The UI flips state and increments the counter in 0ms while reconciling in the background, rolling back cleanly only if the request fails.

## Engineering Notes

Locking a star or toggle button behind a 650ms network roundtrip makes even fast web apps feel sluggish and broken. **Optimistic UI** assumes the common 99% success case: it commits the desired visual state in **0ms** and reconciles asynchronously.

The craft lives in the failure path — an optimistic update without deterministic rollback lies to the user and corrupts local state.

### Engineering Mechanics

1. Separate **server-committed truth** (`committedState`) from **projected UI state** (`optimisticState`) so rollback is a pure assignment.
2. Track a monotonic per-item **request sequence ID** (`reqSeq`) so out-of-order responses from rapid clicks can never overwrite newer intent.
3. Display only subtle non-blocking sync telemetry while in flight — never disable controls for routine idempotent toggles.
4. On HTTP 4xx/5xx failure, immediately restore `committedState` and surface a brief inline rollback notice explaining what happened.

## Symptom Triggers & Multilingual Aliases

- **EN**: button feels laggy, instant like toggle, zero perceived latency, optimistic update, rollback on failure, slow bookmark click, pending mutation, responsive interaction
- **ZH**: 乐观更新、点击卡顿、点赞延迟、收藏按钮没反应、0ms 即时响应、失败自动回滚、弱网交互优化、状态回滚
