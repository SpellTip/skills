# Safe Triangle Submenu (安全三角子菜单) — Reference Specification

- **Canonical Slug**: `safe-triangle-submenu`
- **Spell No.**: `#313`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 安全三角子菜单 · 安全三角サブメニュー
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/safe-triangle-submenu
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/safe-triangle-submenu
- **Live Markdown API**: https://spelltip.com/api/spells/safe-triangle-submenu.md

## Core Insight

Ever wondered why Amazon’s submenu never closes when you move diagonally? That invisible shield is a Safe Triangle.

> 中文要点：为什么大厂多级菜单斜着滑过去从来不会误关？光标后面藏着一个隐形 Safe Triangle。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop the nested dropdown submenu from closing when I move my mouse diagonally toward its items.
> 修复二级菜单斜着滑过去点子项时，擦到下面一行就被抢走关闭的问题。

### Canonical Prompt Spec (After)

```text
Implement a Safe Triangle Submenu guard: track pointer positions over the parent menu, construct the triangle from the prior pointer point to the open submenu’s two nearest corners (via 2D cross-product point-in-triangle check or dynamic polygon bridge), hold the active submenu while the cursor moves inside the triangle, switch immediately when moving vertically outside it, and fall back after 300ms if the cursor stops on a sibling row.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Move diagonally from "File" across the next row toward "Export", then replay moving straight down.
- **CAST: OFF (Default Failure)**: Grazing the sibling row switches menus immediately, so "Export" vanishes before the cursor arrives.
- **CAST: ON (With Safe Triangle Submenu)**: Movement inside the triangle from cursor to submenu corners keeps "File" open; moving straight down exits the triangle and switches.

## Engineering Notes

When users open a flyout submenu and move their cursor diagonally toward a submenu item, their pointer inevitably grazes the sibling row below. A naive `mouseenter` listener switches menus immediately, slamming the submenu shut right before the click. A **Safe Triangle Submenu** builds a geometric grace zone between the cursor's anchor point and the submenu's two near corners.

### Engineering Mechanics

1. On each `pointermove` over the parent menu list, construct the triangle formed by the previous cursor position `P0` and the open submenu's top-near and bottom-near corners `(C1, C2)`.
2. Test whether the current pointer `P` lies inside `△(P0, C1, C2)` using three 2D cross-product orientation checks (or a CSS `clip-path: polygon()` invisible hit bridge).
3. While the pointer advances inside the triangle, hold the active submenu open and defer switching to hovered sibling rows; moving straight downward exits the triangle immediately and switches with zero sluggish delay.
4. Add a short fallback timeout (~300ms) when the pointer stops moving inside the triangle on a sibling row so hovering intentionally over that row eventually switches cleanly.

## Symptom Triggers & Multilingual Aliases

- **EN**: safe triangle submenu, amazon menu aim, diagonal mouse submenu closes, flyout menu polygon bridge, cascading menu hover, pointer corridor submenu
- **ZH**: 二级菜单斜着走就关、去点子项被邻项抢走、安全三角子菜单、级联菜单防误关、斜穿子菜单
