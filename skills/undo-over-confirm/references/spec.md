# Undo over Confirm (撤销优于确认) — Reference Specification

- **Canonical Slug**: `undo-over-confirm`
- **Spell No.**: `#341`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 撤销优于确认 · 確認より元に戻す
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/undo-over-confirm
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/undo-over-confirm
- **Live Markdown API**: https://spelltip.com/api/spells/undo-over-confirm.md

## Core Insight

Stop asking “Are you sure?” on every delete—Gmail and Linear remove it in 0ms with an Undo toast: Undo over Confirm.

> 中文要点：别再每次删除都弹窗问“确定要删吗”——直接删掉再给 5 秒撤销条，这叫 Undo over Confirm。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Replace the annoying delete confirmation popup with instant delete and a temporary Undo bar.
> 去掉烦人的“确定要删除吗”确认弹窗，改成点击直接删除并在底部弹出几秒内可撤销的提示条。

### Canonical Prompt Spec (After)

```text
Replace the blocking delete confirmation modal with Undo over Confirm: remove the item optimistically in 0ms (deferring permanent deletion or using soft delete), display a non-blocking Undo toast with a 5-second draining countdown bar and Cmd/Ctrl+Z support, restore the item to its exact original index on Undo, and reserve confirmation modals exclusively for truly irreversible high-blast-radius actions.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Delete an item from the cleanup list, then recover an accidental deletion.
- **CAST: OFF (Default Failure)**: Every single delete slams a blocking "Are you sure?" modal over the list—doubling clicks and still offering zero undo once confirmed.
- **CAST: ON (With Undo over Confirm)**: Clicking trash removes the row in 0ms and docks a 5-second Undo toast that restores the item to its exact original slot.

## Engineering Notes

Nagging users with *"Are you sure you want to delete this?"* on routine actions trains them into **confirmation blindness** — they stop reading modals and hammer "Delete" on autopilot, so the dialog slows down the 99% intentional path without preventing the 1% mistake. **Undo over Confirm** commits reversible actions immediately and pairs them with a non-blocking **Undo toast** for 5–8 seconds.

### Engineering Mechanics

1. Execute the removal **optimistically in 0ms** so cleaning up a list flows at one click per item with zero modal interruption.
2. Buffer the actual destructive mutation (or perform a **soft delete** with a tombstoned state) while a **5–8s draining Undo toast** remains visible — and wire `⌘Z` / `Ctrl+Z` to the same undo stack.
3. Restore the item cleanly into its **exact original list index** with a brief highlight pulse if the user clicks **Undo**, canceling the pending purge cleanly.
4. Reserve blocking confirmation dialogs strictly for **irreversible, high-blast-radius** operations (e.g., dropping a production database or deleting a billing workspace).

## Symptom Triggers & Multilingual Aliases

- **EN**: undo over confirm, undo toast instead of modal, are you sure dialog annoying, instant delete with undo, reversible action ux, soft delete snackbar
- **ZH**: 撤销优于确认、去掉删除确认弹窗、直接删除加撤销提示、撤销条、误删恢复、非阻塞删除交互
