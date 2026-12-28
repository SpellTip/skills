---
name: spelltip
description: "Master engineering craft router and codebase auditor for UI, UX, visual styles, game feel, and frontend architecture (68 executable SpellTip skills). Use when a user describes visual polish, interaction bugs, platformer feel, or aesthetic styles vaguely in English, Chinese, or Japanese, or asks for a UI/UX craft review."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency lookup, audit, and per-spell generator scripts."
metadata:
  author: SpellTip
  skills_count: "68"
  website: "https://spelltip.com"
  repository: "https://github.com/SpellTip/skills"
---

# SpellTip — Master Engineering Craft Router & Auditor

Stop guessing CSS math, spring curves, SVG filters, or platformer kinematics by hand. This umbrella skill routes vague UI, UX, visual style, architecture, and game-feel descriptions to **68 specialized sibling skills**, each backed by a zero-dependency executable CLI generator or static auditor.

## Progressive Workflow

1. **Diagnose a vague request** (supports EN / ZH / JA symptom queries):

```bash
node scripts/lookup.mjs "softer iOS rounded corners"
node scripts/lookup.mjs "二级菜单斜着移动容易误关"
node scripts/lookup.mjs "platformer jump feels unforgiving"
```

2. **Audit an existing codebase** for high-leverage craft polish opportunities:

```bash
node scripts/audit.mjs ./src
node scripts/audit.mjs ./src --json
```

3. **Execute the matched sibling skill**:
   - Open `../<slug>/SKILL.md` for exact engineering invariants and pitfalls.
   - Run `node ../<slug>/scripts/generate.mjs --help` (or `audit-and-generate.mjs`) to emit deterministic CSS, SVG filters, physics solvers, game-engine controllers, or audit reports.
   - Or fetch live Markdown specs on demand from `https://spelltip.com/api/spells/<slug>.md`.

## Specialized Sibling Skills (68)

### CH. I · Visual Craft (视觉工艺)

- `squircle` — **Squircle** (超椭圆圆角): Computes exact superellipse (|x/a|^n + |y/b|^n = 1) SVG paths, native CSS corner-shape rules, and universal @supports SVG mask fallbacks.
- `concentric-border-radius` — **Concentric Border Radius** (同心圆角): Computes multi-level concentric border-radius tokens (R_inner = max(0, R_outer - padding)) and scans stylesheets for mismatched nested radii.
- `optical-alignment` — **Optical Alignment** (视觉居中): Computes exact optical vs. geometric centroid offsets for play triangles, chevrons, circular overshoot, and icon/cap-height alignment.
- `tabular-numerals` — **Tabular Numerals** (等宽数字): Scans CSS/TSX codebases for live counters, prices, timers, and KPI tables missing tabular-nums, and generates cross-browser CSS/Tailwind utilities.
- `specular-rim-lighting` — **Specular Rim Lighting** (倒角高光): Generates physically directional top-edge specular highlight + masked 1px gradient hairline borders for dark and light elevated cards.
- `bayer-dithering` — **Bayer Dithering** (拜耳有序抖动): Recursively generates normalized 2×2, 4×4, or 8×8 Bayer threshold matrices plus ready-to-use SVG patterns, Canvas 2D TypeScript helpers, and GLSL fragment shaders.
- `bento-grid` — **Bento Grid** (便当盒网格): Generates responsive, concentric-radius Bento Grid layouts with asymmetrical span hierarchy, container queries, and clean mobile collapse.
- `spotlight-border` — **Spotlight Border** (光标聚光边框): Generates a GPU-composited cursor-tracked radial spotlight border with shared group proximity glow, rAF throttling, and reduced-motion/touch guards.
- `metaballs` — **Metaballs** (融球液桥): Generates calibrated SVG gooey filters (feGaussianBlur + feColorMatrix alpha threshold) plus polynomial smooth-min (smin) SDF code for Canvas/GLSL.
- `thin-film-interference` — **Thin-Film Interference** (薄膜干涉): Solves physical thin-film optical path difference (Δ = 2·n·d·cosθ) across viewing angles to emit authentic iridescent foil CSS gradients and GLSL spectral shaders.
- `progressive-blur` — **Progressive Blur** (渐进式模糊): Generates multi-layer staggered mask-image + exponential backdrop-filter blur ramps (0px -> maxBlur) for top/bottom/left/right scroll edges with zero hard seam.
- `oklch` — **OKLCH** (感知均匀色域): Generates perceptually uniform CSS Color 4 OKLCH palettes, relative hover tokens, and Tailwind CSS v4 @theme blocks with constant L* lightness.
- `text-wrap-balance` — **CSS Text-Wrap Balance** (标题均衡换行): Emits production CSS & Tailwind v4 text-wrap: balance (headings) and text-wrap: pretty (body copy) typography rules with optimal ch measure.
- `film-grain` — **Film Grain** (胶片颗粒): Generates zero-dependency inline SVG feTurbulence monochrome film grain overlays in CSS and Tailwind CSS v4 to break 8-bit gradient banding.
- `floyd-steinberg-dithering` — **Floyd–Steinberg Dithering** (误差扩散抖动): Emits serpentine Floyd–Steinberg 1-bit error-diffusion algorithms (7/16, 3/16, 5/16, 1/16) in TypeScript and generates sample 1-bit gradient SVGs.
- `layered-soft-shadows` — **Layered Soft Shadows** (多层柔和阴影): Computes geometrically progressive (2^n) multi-layer tinted CSS box-shadow stacks with tight contact umbra and negative-spread penumbra in CSS, Tailwind v4, and elevation token scales.
- `halftone-screening` — **Halftone Screening** (半调网点): Generates rotated area-preserving halftone dot screens (r = rMax * sqrt(1 - L)) as vector SVG plates, GLSL smoothstep fragment shaders, and TypeScript Canvas renderers.
- `law-of-proximity` — **Law of Proximity** (格式塔接近性): Generates 4px-step tokenized Gestalt spatial systems (CSS variables & Tailwind v4 @theme) enforcing >= 1:3 intra/inter proximity ratios and monotonic nested spacing (intra < inter < pad < outer), plus audits arbitrary spacing tuples for off-grid drift and nesting inversions.
- `isometric-technical-drawing` — **Isometric Technical Drawing** (等轴测技术制图): Projects 3D prisms, true 1:sqrt(3) isometric cylinders, axis-aligned conduits, and ISO dimension calipers into standalone plain SVG with Painter Algorithm depth sorting, 3-tier ISO 128 line weights, optional Z-axis exploded views, and CSS/data-reactive animation hooks.

### CH. II · Interaction Craft (交互工艺)

- `safe-triangle-submenu` — **Safe Triangle Submenu** (安全三角子菜单): Generates point-in-triangle cross-product submenu grace corridors (with live coordinate tester) so diagonal cursor travel never closes nested menus.
- `hysteresis` — **Hysteresis** (迟滞双阈值): Generates dual-threshold hysteresis state machines (distinct enter vs. exit dead-band) and simulates noisy input traces directly in the terminal.
- `rubber-banding` — **Rubber-Banding** (阻尼回弹): Implements Apple iOS asymptotic overscroll resistance f(x, d, c) = (x·d·c)/(d + c·x) + inverse solver, displacement table, and TS/React helper.
- `touch-target-expansion` — **Touch Target Expansion** (触控热区扩展): Scans TSX/CSS codebases for undersized icon buttons (< 44px) and generates zero-layout-shift ::after hit-slop CSS and React Native hitSlop helpers.
- `optimistic-ui` — **Optimistic UI** (乐观更新): Generates race-safe optimistic mutation controllers with snapshot rollback, monotonic sequence guards, and failure recovery notifications.
- `undo-over-confirm` — **Undo over Confirm** (撤销优于确认): Scans codebases for blocking window.confirm() interruptions and generates a deferred-commit Undo queue with Cmd/Ctrl+Z and beforeunload flush.
- `magnetic-button` — **Magnetic Cursor** (磁吸按钮): Generates dual-layer magnetic pull + damped spring return controllers (outer container + inner label parallax) gated cleanly for fine pointers and reduced motion.
- `spring-overshoot` — **Spring Physics** (弹簧物理): Simulates a real damped harmonic oscillator (stiffness/damping/mass) to compute ζ, overshoot %, settle time, Motion config, pure CSS linear() curves, and an ASCII curve plot.
- `toast-stacking` — **Toast Stacking** (深度堆叠通知): Computes exact 3D depth-scaled toast stack transforms (translateY, scale, opacity, z-index) and hover-expansion CSS + aria-live markup.
- `stick-to-bottom-scroll` — **Stick-to-Bottom Scroll** (智能贴底滚动): Generates a zero-hijack Stick-to-Bottom Scroll hook with ResizeObserver tracking, programmatic-scroll guard, and Jump-to-Latest state.
- `streaming-markdown-stabilizer` — **Streaming Markdown Stabilizer** (流式 Markdown 稳态渲染): Generates a zero-dependency Streaming Markdown Stabilizer that virtually closes dangling ** / ` / ``` tokens and splits memoizable blocks.
- `odometer-roll` — **Odometer Roll** (里程表滚数): Computes directional per-column carry/borrow step plans (wrapping 9->0 forward without rewinding) and emits accessible tabular-nums Odometer Roll components in React, CSS, and TypeScript.
- `dither-dissolve` — **Dither Dissolve** (拜耳抖动转场): Generates phase-locked 4×4 Bayer ordered-dither SVG data-URI masks, synchronized frontier pixel spark overlays, CSS steps(N, end) keyframes, and zero-JS React transition wrappers.

### CH. III · Game Feel (游戏手感)

- `coyote-time` — **Coyote Time** (土狼时间): Converts coyote-time grace windows between ms and frames and generates double-jump-safe Coyote Time controllers for TypeScript, Unity C#, and Godot GDScript.
- `hitstop` — **Hitstop** (顿帧): Calibrates combat impact hitstop freeze budgets (light/medium/heavy/parry) and generates unscaled-time micro-shake freeze controllers for TS, Unity, and Godot.
- `impact-frame` — **Impact Frame** (冲击帧): Plans 1–3 frame high-contrast monochrome/inverted Impact Frame flashes synced inside Hitstop windows with photosensitivity cooldown guards.
- `squash-and-stretch` — **Squash & Stretch** (挤压与拉伸): Solves exact constant-volume/area Squash & Stretch transforms (sx·sy = 1 in 2D, sx·sy·sz = 1 in 3D) anchored at the contact pivot.
- `anticipation` — **Anticipation** (蓄力预备): Computes exact 3-phase action frame budgets (Anticipation -> Action -> Follow-Through) with telegraph displacement and cancel-window state machines.
- `jump-buffering` — **Jump Buffering** (跳跃预输入): Generates a unified Jump Buffer + Coyote Time dual-timer platformer jump resolver for TypeScript, Unity C#, and Godot GDScript.
- `variable-jump-height` — **Variable Jump Height** (可变跳高): Analytically solves exact jump launch velocity (v0), base gravity (g), low-jump cut gravity, and crisp fall gravity from designer-friendly maxHeight / minHeight / timeToApex.
- `corner-correction` — **Corner Correction** (边角修正): Computes outer/inner ceiling probe ray offsets and generates pixel-stepped lateral Corner Correction nudge solvers that preserve upward jump momentum.
- `camera-dead-zone` — **Camera Dead Zone** (镜头死区): Generates 2D platformer Camera Dead-Zone + directional look-ahead + framerate-independent exponential smoothing (1 - exp(-λ·dt)) for TS, Unity, and Godot.
- `sprite-stacking` — **Sprite Stacking** (精灵堆叠): Generates a complete Canvas 2D pseudo-3D Sprite Stacking renderer (vertical layer offset + per-slice rotation + nearest-neighbor crispness) and starter SVG slice sheets.
- `frame-rate-independent-damping` — **Frame-Rate-Independent Damping** (帧率无关指数阻尼): Solves exact frame-rate-independent exponential decay constants (λ = ln(2) / halfLife), compares 30/60/120/144 FPS step factors, and exports TS / Unity C# / Godot.
- `trauma-based-screen-shake` — **Trauma-Based Screen Shake** (创伤值震屏): Computes Trauma^2 / Trauma^3 camera shake decay curves and exports smooth 1D Perlin noise screen shake implementations for TS, Unity C#, and Godot.
- `particle-burst` — **Particle Burst** (粒子迸发): Calibrates zero-GC fixed-capacity ring-buffer particle pools and generates surface-normal directional burst emitters with exponential drag and gravity for TS, Unity C#, and Godot.
- `smear-frames` — **Smear Frames** (涂抹残影帧): Computes procedural 1–2 frame polar crescent smear ribbon vertices and angular-velocity triggers for TypeScript Canvas, Unity C#, and Godot 4.
- `two-bone-inverse-kinematics` — **Two-Bone Inverse Kinematics** (双骨反向动力学): Solves exact O(1) Law of Cosines hip/knee angles, reach clamping, and knee joint coordinates for TypeScript, Unity C#, and Godot 4.
- `apex-hang` — **Apex Hang** (顶点滞空): Calibrates 3-phase jump gravity (1.0g rise, anti-gravity apex band, snappy fast-fall) and exports TS Canvas, Unity C# (Y-up), and Godot 4 GDScript code.
- `bitmask-autotiling` — **Bitmask Autotiling** (位掩码自动拼接): Generates exact 4-bit (16-tile) or corner-gated 8-bit Blob (47-tile) O(1) TILE_LUT lookup tables and incremental 3x3 neighborhood updaters for TS, Unity C# (Y-up), and Godot 4.
- `greedy-meshing` — **Greedy Meshing** (贪婪网格合并): Runs real 6-axis Naive Face Culling vs. Greedy Meshing on architectural/parametric voxel chunks, verifies exact surface-area conservation, and generates production Three.js TS, Unity C#, and Godot 4 mesh builders.
- `voxel-dda-raycasting` — **Voxel DDA Raycasting** (体素 DDA 光线步进): Executes real 3D Amanatides & Woo Voxel DDA traversal vs. naive fixed-step raymarching to detect thin-wall leaks, exact face normals, and step counts, and emits production TS, GLSL, WGSL, and Unity C# voxel DDA raycasters.
- `voxelization` — **Voxelization** (体素化): Bakes 2D stacked pixel slices (coupe/keep/ship) or Wavefront .obj meshes into a single 6-neighbor hidden-face-culled 3D voxel mesh, benchmarking draw-call (-92%) and overdraw reductions while exporting TS/Three.js, Unity C#, Godot GDScript, or baked .obj geometry.
- `isometric-pixel-art` — **Isometric Pixel Art** (等距像素画): Audits 2:1 dimetric pixel edges vs. 30° floating-point jaggies, computes exact integer projection, inverse mouse-picking & Painter Algorithm sort order, and exports TypeScript/Canvas, Unity C#, Godot GDScript, or crisp pixel-art SVG dioramas.

### CH. IV · Architecture (前端架构)

- `unidirectional-data-flow` — **Unidirectional Data Flow** (单向数据流): Audits React/TS codebases for bidirectional useEffect state-sync loops and scaffolds strict Action -> Pure Reducer -> Derived Selectors modules.
- `url-as-state` — **URL as State** (URL 即状态): Compiles a concise field schema into a type-safe URLSearchParams parser/serializer with default-omission, validation, and pushState/replaceState policies.

### CH. V · Visual Styles (视觉风格)

- `neo-brutalism` — **Neo-Brutalism** (新粗野主义): Generates crisp 0px-blur Neo-Brutalism CSS tokens, press-translation button states, and verifies WCAG AA contrast ratios mathematically.
- `swiss-style` — **Swiss Style** (瑞士国际主义): Computes a mathematical International Typographic Style modular type scale, baseline-snapped line heights, and asymmetrical 12-column hairline grid tokens.
- `editorial-layout` — **Editorial** (杂志排版风): Computes print-monograph reading measure (58–70ch), high-contrast serif/mono scale, drop-cap geometry, and generous reading margins in paper or dark obsidian themes.
- `retro-terminal` — **Retro Terminal** (复古终端): Generates authentic phosphor CRT palettes (amber P3, green P1, ice phosphor), GPU-cheap scanline overlays, bloom glows, and reduced-motion flicker guards.
- `glassmorphism` — **Glassmorphism** (毛玻璃拟态): Generates calibrated frosted Glassmorphism CSS (directional translucent gradient + backdrop-filter blur/saturate + top specular rim + @supports fallback).
- `liquid-glass` — **Liquid Glass** (液态玻璃): Generates optical Liquid Glass CSS + SVG feTurbulence/feDisplacementMap refraction filters + Fresnel dual-rim specular highlights with automatic Safari/Firefox fallback.
- `ditherpunk` — **Ditherpunk** (1-Bit 抖动美学): Generates true-binary 1-bit Ditherpunk CSS tokens, SVG Bayer 25%/50%/75% dot-matrix tiles, 50% checkerboard dithered drop shadows, 1-bit pinstripe titlebars, integer-scaled bitmap pixel typography rules, and WCAG contrast verification across Obsidian, Mac 1984, and Playdate presets.

### CH. VI · Video & Motion (视频动效)

- `kinetic-typography` — **Kinetic Typography** (动态排版快剪): Computes exact BPM-locked Remotion <Sequence> frame schedules, masked baseline reveal spring configs, polarity-inversion cut indices, and typography tokens.
- `saas-3d-camera-pan` — **SaaS 3D Camera Pan** (产品界面 3D 运镜): Solves exact Remotion 3D camera-rig translateX/translateY focus compensation, safe-margin bounds, and cubic-Bezier virtual cursor paths for zoomed SaaS UI demos.
- `vox-explainer` — **Vox Explainer** (杂志拼贴解说风): Generates deterministic 12fps Posterize-Time step formulas, 3-frame Boiling Line SVG path offsets, Vox newsprint/highlighter palettes with contrast verification, and clip-path wipe timing.
- `3b1b-blackboard` — **3B1B Blackboard** (黑板数学推演风): Outputs verified Manim/3Blue1Brown semantic color tokens, strictly non-overlapping write->morph->highlight frame schedules, and smooth SVG stroke-dashoffset formulas.
- `data-storytelling` — **Data Storytelling** (动态数据叙事): Normalizes chart series, calculates 4-frame staggered spring entrances, injects an explicit 24-frame Dramatic Hold at the inflection point, and computes safe Callout Pin coordinates.
- `match-cut` — **Match Cut** (匹配剪辑): Solves monotonically decelerating Remotion Graphic Match Cut / Logo Match Cut frame schedules, validates 3-color contrast & center-emblem polarity, rotates 24 authentic viral visual archetypes, and synthesizes a full 4-layer cut-locked PCM WAV BGM track (pentatonic marimba + 808 sub-bass + sweeping synth pad + lockup chord).

## Live Ecosystem Links

- Interactive Demos (10 languages): https://spelltip.com
- Full Skills Repo: https://github.com/SpellTip/skills
- Chrome New Tab Extension: https://chromewebstore.google.com/detail/jbhojlimdiecloljnneefejbpolhnpoi
- Live LLMs Index: https://spelltip.com/llms.txt
