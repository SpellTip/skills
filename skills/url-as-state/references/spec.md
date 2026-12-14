# URL as State (URL 即状态) — Reference Specification

- **Canonical Slug**: `url-as-state`
- **Spell No.**: `#705`
- **Chapter**: CH. IV · Architecture (前端架构)
- **Aliases**: URL 即状态 · URLステート
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/url-as-state
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/url-as-state
- **Live Markdown API**: https://spelltip.com/api/spells/url-as-state.md

## Core Insight

Hit refresh and every filter and page number resets to zero? Tell AI to treat URL as State.

> 中文要点：辛辛苦苦筛好分类翻到第 3 页，一刷新全归零？一句话让 AI 把筛选写进地址栏：URL as State。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the category filter and page number stay preserved when the user reloads the page or shares the link with someone else.
> 让分类筛选和分页页码在刷新页面后不丢失，而且复制链接发给别人也能打开一模一样的筛选结果。

### Canonical Prompt Spec (After)

```text
Persist view filters and pagination using URL as State: synchronize category filter and page number bidirectionally with URL search params (e.g. ?cat=design&p=2), parse and validate params with safe typed fallbacks on mount and popstate so reloads and shared links restore the exact view, use pushState for discrete filter/page changes (and replaceState for high-frequency typing), and omit default values cleanly to keep URLs readable.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Pick a category chip and page number, then click the mini browser Reload button (or press Space).
- **CAST: OFF (Default Failure)**: Memory-only state vanishes on reload—the view snaps back to All · Page 1 and the address bar stays bare.
- **CAST: ON (With URL as State)**: Query parameters (?cat=design&p=2) live in the address bar, restoring the exact filter and page after reload.

## Engineering Notes

When active filters, sort order, and pagination live exclusively inside ephemeral `useState`, every browser refresh wipes the screen straight back to `All · Page 1`, the Back button jumps out of the app, and pasting the link to a teammate opens a completely different view. Treating the **URL as State** elevates query parameters (`?cat=design&p=2`) into the canonical source of navigation view state.

### Engineering Mechanics

1. Serialize shareable view parameters (category filter, search query, sort key, page number) directly into **URL search params** (e.g. `?cat=design&p=2`) and read them as the single source of truth on initial render and reload.
2. Validate and **coerce parsed query params with safe defaults** (e.g. whitelist allowed categories, clamp `p` to `1..N`) so hand-edited or stale URLs never crash the UI.
3. Choose history semantics deliberately: use `pushState` for meaningful navigation steps (switching category or page so Back works naturally) and `replaceState` for high-frequency keystrokes like live search typing.
4. Keep purely transient UI chrome (hover menus, open dropdowns, unsaved modal drafts) out of the URL so addresses stay clean, human-readable, and bookmark-worthy.

## Symptom Triggers & Multilingual Aliases

- **EN**: url as state, url query params, search params state, filter resets on refresh, shareable filter link, deep linking, pagination lost on reload, history pushState
- **ZH**: URL 即状态、URL状态、刷新后筛选丢失、翻页刷新归零、地址栏参数同步、可分享筛选链接、Query参数持久化、深度链接
