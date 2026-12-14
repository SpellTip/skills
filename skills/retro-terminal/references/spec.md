# Retro Terminal (复古终端) — Reference Specification

- **Canonical Slug**: `retro-terminal`
- **Spell No.**: `#804`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 复古终端 · レトロターミナル
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/retro-terminal
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/retro-terminal
- **Live Markdown API**: https://spelltip.com/api/spells/retro-terminal.md

## Core Insight

Want tactile developer-instrument aura instead of another rounded dark widget? Ask AI for Retro Terminal TUI.

> 中文要点：厌倦了圆角暗黑 SaaS 卡片？用等宽框线、反色焦点条与磷光质感做出精密仪器氛围，叫 Retro Terminal。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Style this developer console like a sleek retro CRT terminal TUI with monospace framing, inverted selection bar, and amber phosphor glow.
> 把这个开发者控制台做成克制高级的复古终端 TUI 风格：等宽字体、直角框线、反色选中行和琥珀磷光。

### Canonical Prompt Spec (After)

```text
Style this interface as a disciplined Retro Terminal (TUI): enforce border-radius: 0 and a strict single monospace font family over deep obsidian (#080A08); pick one authentic CRT phosphor accent (amber #F5A623, P31 green #4AF626, or ice cyan #67E8F9) with crisp 1px borders and subtle <=4% opacity horizontal scanlines; highlight active menu items with solid foreground/background inversion and a > cursor; and pair tabular stdout telemetry with a blinking block cursor and bottom [↑↓] hotkey bar.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Cycle phosphor themes (P3 Amber, P1 Green, P4 Ice) and trigger live telemetry commands.
- **CAST: OFF (Default Failure)**: Muted wireframe placeholder panel with flat monochrome lines and no CRT phosphor character.
- **CAST: ON (With Retro Terminal)**: Monospace box-drawing frames, subtle CRT scanlines, phosphor text glow, blinking block cursor, and crisp keyboard-first status bars.

## Engineering Notes

Generic dark-mode dashboards blur together in rounded slate cards and translucent blue pills. A disciplined **Retro Terminal (TUI)** aesthetic channels the clarity of hardware instruments and text-mode consoles—zero border-radius, strict character-cell alignment, solid inverted focus bars, and restrained monochrome phosphor accents.

### Style Rules

1. **Zero Radius & Crisp Frame Rules**: set `border-radius: 0` universally and partition panes with crisp `1px` borders or Unicode box-drawing anchors (`┌─ ┴ ─┐`) locked to a single monospace font family.
2. **Inverted High-Contrast Active Bar**: highlight the focused command or row by inverting foreground and background solidly (`bg: phosphor, text: #080A08`) with a `>` cursor prefix instead of faint hover tints.
3. **Single-Phosphor Discipline**: commit to *one* authentic monochrome CRT phosphor at a time (Amber `#F5A623`, P31 Green `#4AF626`, or Ice Cyan `#67E8F9`) over obsidian `#080A08`, reserving subtle `2px–3px` scanlines at `≤ 4%` opacity so text stays razor sharp.
4. **Keyboard-First Status Footer**: anchor panels with a live blinking block cursor (`█`), tabular monospace metrics, and an explicit bottom hotkey legend (`[↑↓] SELECT  [ENTER] RUN`).

## Symptom Triggers & Multilingual Aliases

- **EN**: retro terminal, tui aesthetic, crt amber console, command line ui, monospace dashboard, developer instrument ui, ascii box drawing
- **ZH**: 复古终端、终端风格、TUI 界面、命令行风格、CRT 琥珀屏、极客控制台、等宽框线
