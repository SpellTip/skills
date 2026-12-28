# SpellTip Skills — Executable Engineering Craft Skills for AI Coding Agents

> **Name the effect once, compute the exact math, and ship on the first try.**
>
> **中文简介**：[SpellTip](https://spelltip.com/zh) 官方 Agent Skills 仓库。遵循开放的 Agent Skills 规范，面向各类 AI 编程 Agent 与命令行助手，收录 **68 个独立可安装的专业工程与设计技能 + 1 个总控路由与代码体检技能（共 69 个 Skills）**。每个 Skill 不只是提示词，而是内置**零依赖可执行的 Node.js 脚本**（超椭圆路径/SVG 滤镜/弹簧物理求解/游戏运动学公式/薄膜干涉光学谱/静态代码体检等），让 AI 直接算准参数并产出生产级代码。

[![Website](https://img.shields.io/badge/Website-spelltip.com-D4A359?style=flat-square&logoColor=141413)](https://spelltip.com)
[![Skills](https://img.shields.io/badge/Agent_Skills-69_Executable-141413?style=flat-square)](./skills)
[![Chrome Extension](https://img.shields.io/badge/Chrome-New_Tab_Extension-4285F4?style=flat-square)](https://chromewebstore.google.com/detail/jbhojlimdiecloljnneefejbpolhnpoi)
[![X](https://img.shields.io/badge/X-@spelltip-000000?style=flat-square)](https://x.com/spelltip)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

---

## Quick Install

Install the full suite or pick individual craft skills with the [Agent Skills CLI](https://skills.sh):

```bash
# Install all 69 skills (master router + 68 specialized craft skills)
npx skills add SpellTip/skills

# Install only the master router + codebase craft auditor
npx skills add SpellTip/skills --skill spelltip

# Install specific skills on demand
npx skills add SpellTip/skills --skill squircle --skill progressive-blur --skill spring-overshoot
```

Or load the lightweight progressive-disclosure web index directly:
- Skill file: `https://spelltip.com/skill.md`
- Agent Skills Discovery JSON: `https://spelltip.com/.well-known/agent-skills/index.json`
- Full LLMs Corpus: `https://spelltip.com/llms-full.txt`

---

## Why Executable Skills Instead of Plain Prompts?

Prompt-only skills still leave LLMs hand-guessing superellipse paths, SVG displacement filters, exponential blur stops, spring damping ratios ($\zeta$), optical thin-film wavelengths, or platformer jump kinematics ($v_0 = 2H/t_{apex}$).

Every skill in `SpellTip/skills` follows the open [Agent Skills specification](https://agentskills.io) and ships:

1. **`SKILL.md`** — Trigger conditions, non-negotiable engineering invariants, common pitfalls, and verification checklists.
2. **`scripts/*.mjs`** — Zero-dependency Node.js 18+ CLI generators, physics/geometry solvers, and static codebase auditors (all support `--help` and `--json`).
3. **`references/spec.md`** — Full engineering notes, `CAST: OFF -> ON` behavioral diffs, multilingual aliases (EN / ZH / JA), and direct links to live interactive sandboxes on [spelltip.com](https://spelltip.com).

### Example CLI Outputs

```bash
# 1. Diagnose a vague prompt in English or Chinese
node skills/spelltip/scripts/lookup.mjs "二级菜单斜着滑容易误关"

# 2. Audit an existing frontend repo for missing tabular-nums, confirm(), small touch targets
node skills/spelltip/scripts/audit.mjs ./src

# 3. Generate an iOS Squircle CSS + SVG mask fallback
node skills/squircle/scripts/generate.mjs --exponent 4.4 --radius 32 --format css

# 4. Simulate a damped spring and emit pure CSS linear() + ASCII curve
node skills/spring-overshoot/scripts/generate.mjs --stiffness 260 --damping 16 --format ascii

# 5. Solve exact platformer jump velocity & asymmetric gravity analytically
node skills/variable-jump-height/scripts/generate.mjs --max-height 128 --min-height 48 --time-to-apex 0.36
```

---

## Complete Skill Catalog (69 Skills)

### Master Router & Auditor (1)

| Skill | Role | Executable Scripts |
| :--- | :--- | :--- |
| [`spelltip`](./skills/spelltip/SKILL.md) | **Master Craft Router & Static Auditor** | `scripts/lookup.mjs` (EN/ZH/JA symptom search) · `scripts/audit.mjs` (codebase polish scanner) |

### CH. I · Visual Craft · 视觉工艺 (19)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`squircle`](./skills/squircle/SKILL.md) | **Squircle**<br/><sub>超椭圆圆角</sub> | Computes exact superellipse (|x/a|^n + |y/b|^n = 1) SVG paths, native CSS corner-shape rules, and universal @supports SVG mask fallbacks. | [Live Demo](https://spelltip.com/en/spell/squircle) |
| [`concentric-border-radius`](./skills/concentric-border-radius/SKILL.md) | **Concentric Border Radius**<br/><sub>同心圆角</sub> | Computes multi-level concentric border-radius tokens (R_inner = max(0, R_outer - padding)) and scans stylesheets for mismatched nested radii. | [Live Demo](https://spelltip.com/en/spell/concentric-border-radius) |
| [`optical-alignment`](./skills/optical-alignment/SKILL.md) | **Optical Alignment**<br/><sub>视觉居中</sub> | Computes exact optical vs. geometric centroid offsets for play triangles, chevrons, circular overshoot, and icon/cap-height alignment. | [Live Demo](https://spelltip.com/en/spell/optical-alignment) |
| [`tabular-numerals`](./skills/tabular-numerals/SKILL.md) | **Tabular Numerals**<br/><sub>等宽数字</sub> | Scans CSS/TSX codebases for live counters, prices, timers, and KPI tables missing tabular-nums, and generates cross-browser CSS/Tailwind utilities. | [Live Demo](https://spelltip.com/en/spell/tabular-numerals) |
| [`specular-rim-lighting`](./skills/specular-rim-lighting/SKILL.md) | **Specular Rim Lighting**<br/><sub>倒角高光</sub> | Generates physically directional top-edge specular highlight + masked 1px gradient hairline borders for dark and light elevated cards. | [Live Demo](https://spelltip.com/en/spell/specular-rim-lighting) |
| [`bayer-dithering`](./skills/bayer-dithering/SKILL.md) | **Bayer Dithering**<br/><sub>拜耳有序抖动</sub> | Recursively generates normalized 2×2, 4×4, or 8×8 Bayer threshold matrices plus ready-to-use SVG patterns, Canvas 2D TypeScript helpers, and GLSL fragment shaders. | [Live Demo](https://spelltip.com/en/spell/bayer-dithering) |
| [`bento-grid`](./skills/bento-grid/SKILL.md) | **Bento Grid**<br/><sub>便当盒网格</sub> | Generates responsive, concentric-radius Bento Grid layouts with asymmetrical span hierarchy, container queries, and clean mobile collapse. | [Live Demo](https://spelltip.com/en/spell/bento-grid) |
| [`spotlight-border`](./skills/spotlight-border/SKILL.md) | **Spotlight Border**<br/><sub>光标聚光边框</sub> | Generates a GPU-composited cursor-tracked radial spotlight border with shared group proximity glow, rAF throttling, and reduced-motion/touch guards. | [Live Demo](https://spelltip.com/en/spell/spotlight-border) |
| [`metaballs`](./skills/metaballs/SKILL.md) | **Metaballs**<br/><sub>融球液桥</sub> | Generates calibrated SVG gooey filters (feGaussianBlur + feColorMatrix alpha threshold) plus polynomial smooth-min (smin) SDF code for Canvas/GLSL. | [Live Demo](https://spelltip.com/en/spell/metaballs) |
| [`thin-film-interference`](./skills/thin-film-interference/SKILL.md) | **Thin-Film Interference**<br/><sub>薄膜干涉</sub> | Solves physical thin-film optical path difference (Δ = 2·n·d·cosθ) across viewing angles to emit authentic iridescent foil CSS gradients and GLSL spectral shaders. | [Live Demo](https://spelltip.com/en/spell/thin-film-interference) |
| [`progressive-blur`](./skills/progressive-blur/SKILL.md) | **Progressive Blur**<br/><sub>渐进式模糊</sub> | Generates multi-layer staggered mask-image + exponential backdrop-filter blur ramps (0px -> maxBlur) for top/bottom/left/right scroll edges with zero hard seam. | [Live Demo](https://spelltip.com/en/spell/progressive-blur) |
| [`oklch`](./skills/oklch/SKILL.md) | **OKLCH**<br/><sub>感知均匀色域</sub> | Generates perceptually uniform CSS Color 4 OKLCH palettes, relative hover tokens, and Tailwind CSS v4 @theme blocks with constant L* lightness. | [Live Demo](https://spelltip.com/en/spell/oklch) |
| [`text-wrap-balance`](./skills/text-wrap-balance/SKILL.md) | **CSS Text-Wrap Balance**<br/><sub>标题均衡换行</sub> | Emits production CSS & Tailwind v4 text-wrap: balance (headings) and text-wrap: pretty (body copy) typography rules with optimal ch measure. | [Live Demo](https://spelltip.com/en/spell/text-wrap-balance) |
| [`film-grain`](./skills/film-grain/SKILL.md) | **Film Grain**<br/><sub>胶片颗粒</sub> | Generates zero-dependency inline SVG feTurbulence monochrome film grain overlays in CSS and Tailwind CSS v4 to break 8-bit gradient banding. | [Live Demo](https://spelltip.com/en/spell/film-grain) |
| [`floyd-steinberg-dithering`](./skills/floyd-steinberg-dithering/SKILL.md) | **Floyd–Steinberg Dithering**<br/><sub>误差扩散抖动</sub> | Emits serpentine Floyd–Steinberg 1-bit error-diffusion algorithms (7/16, 3/16, 5/16, 1/16) in TypeScript and generates sample 1-bit gradient SVGs. | [Live Demo](https://spelltip.com/en/spell/floyd-steinberg-dithering) |
| [`layered-soft-shadows`](./skills/layered-soft-shadows/SKILL.md) | **Layered Soft Shadows**<br/><sub>多层柔和阴影</sub> | Computes geometrically progressive (2^n) multi-layer tinted CSS box-shadow stacks with tight contact umbra and negative-spread penumbra in CSS, Tailwind v4, and elevation token scales. | [Live Demo](https://spelltip.com/en/spell/layered-soft-shadows) |
| [`halftone-screening`](./skills/halftone-screening/SKILL.md) | **Halftone Screening**<br/><sub>半调网点</sub> | Generates rotated area-preserving halftone dot screens (r = rMax * sqrt(1 - L)) as vector SVG plates, GLSL smoothstep fragment shaders, and TypeScript Canvas renderers. | [Live Demo](https://spelltip.com/en/spell/halftone-screening) |
| [`law-of-proximity`](./skills/law-of-proximity/SKILL.md) | **Law of Proximity**<br/><sub>格式塔接近性</sub> | Generates 4px-step tokenized Gestalt spatial systems (CSS variables & Tailwind v4 @theme) enforcing >= 1:3 intra/inter proximity ratios and monotonic nested spacing (intra < inter < pad < outer), plus audits arbitrary spacing tuples for off-grid drift and nesting inversions. | [Live Demo](https://spelltip.com/en/spell/law-of-proximity) |
| [`isometric-technical-drawing`](./skills/isometric-technical-drawing/SKILL.md) | **Isometric Technical Drawing**<br/><sub>等轴测技术制图</sub> | Projects 3D prisms, true 1:sqrt(3) isometric cylinders, axis-aligned conduits, and ISO dimension calipers into standalone plain SVG with Painter Algorithm depth sorting, 3-tier ISO 128 line weights, optional Z-axis exploded views, and CSS/data-reactive animation hooks. | [Live Demo](https://spelltip.com/en/spell/isometric-technical-drawing) |

### CH. II · Interaction Craft · 交互工艺 (13)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`safe-triangle-submenu`](./skills/safe-triangle-submenu/SKILL.md) | **Safe Triangle Submenu**<br/><sub>安全三角子菜单</sub> | Generates point-in-triangle cross-product submenu grace corridors (with live coordinate tester) so diagonal cursor travel never closes nested menus. | [Live Demo](https://spelltip.com/en/spell/safe-triangle-submenu) |
| [`hysteresis`](./skills/hysteresis/SKILL.md) | **Hysteresis**<br/><sub>迟滞双阈值</sub> | Generates dual-threshold hysteresis state machines (distinct enter vs. exit dead-band) and simulates noisy input traces directly in the terminal. | [Live Demo](https://spelltip.com/en/spell/hysteresis) |
| [`rubber-banding`](./skills/rubber-banding/SKILL.md) | **Rubber-Banding**<br/><sub>阻尼回弹</sub> | Implements Apple iOS asymptotic overscroll resistance f(x, d, c) = (x·d·c)/(d + c·x) + inverse solver, displacement table, and TS/React helper. | [Live Demo](https://spelltip.com/en/spell/rubber-banding) |
| [`touch-target-expansion`](./skills/touch-target-expansion/SKILL.md) | **Touch Target Expansion**<br/><sub>触控热区扩展</sub> | Scans TSX/CSS codebases for undersized icon buttons (< 44px) and generates zero-layout-shift ::after hit-slop CSS and React Native hitSlop helpers. | [Live Demo](https://spelltip.com/en/spell/touch-target-expansion) |
| [`optimistic-ui`](./skills/optimistic-ui/SKILL.md) | **Optimistic UI**<br/><sub>乐观更新</sub> | Generates race-safe optimistic mutation controllers with snapshot rollback, monotonic sequence guards, and failure recovery notifications. | [Live Demo](https://spelltip.com/en/spell/optimistic-ui) |
| [`undo-over-confirm`](./skills/undo-over-confirm/SKILL.md) | **Undo over Confirm**<br/><sub>撤销优于确认</sub> | Scans codebases for blocking window.confirm() interruptions and generates a deferred-commit Undo queue with Cmd/Ctrl+Z and beforeunload flush. | [Live Demo](https://spelltip.com/en/spell/undo-over-confirm) |
| [`magnetic-button`](./skills/magnetic-button/SKILL.md) | **Magnetic Cursor**<br/><sub>磁吸按钮</sub> | Generates dual-layer magnetic pull + damped spring return controllers (outer container + inner label parallax) gated cleanly for fine pointers and reduced motion. | [Live Demo](https://spelltip.com/en/spell/magnetic-button) |
| [`spring-overshoot`](./skills/spring-overshoot/SKILL.md) | **Spring Physics**<br/><sub>弹簧物理</sub> | Simulates a real damped harmonic oscillator (stiffness/damping/mass) to compute ζ, overshoot %, settle time, Motion config, pure CSS linear() curves, and an ASCII curve plot. | [Live Demo](https://spelltip.com/en/spell/spring-overshoot) |
| [`toast-stacking`](./skills/toast-stacking/SKILL.md) | **Toast Stacking**<br/><sub>深度堆叠通知</sub> | Computes exact 3D depth-scaled toast stack transforms (translateY, scale, opacity, z-index) and hover-expansion CSS + aria-live markup. | [Live Demo](https://spelltip.com/en/spell/toast-stacking) |
| [`stick-to-bottom-scroll`](./skills/stick-to-bottom-scroll/SKILL.md) | **Stick-to-Bottom Scroll**<br/><sub>智能贴底滚动</sub> | Generates a zero-hijack Stick-to-Bottom Scroll hook with ResizeObserver tracking, programmatic-scroll guard, and Jump-to-Latest state. | [Live Demo](https://spelltip.com/en/spell/stick-to-bottom-scroll) |
| [`streaming-markdown-stabilizer`](./skills/streaming-markdown-stabilizer/SKILL.md) | **Streaming Markdown Stabilizer**<br/><sub>流式 Markdown 稳态渲染</sub> | Generates a zero-dependency Streaming Markdown Stabilizer that virtually closes dangling ** / ` / ``` tokens and splits memoizable blocks. | [Live Demo](https://spelltip.com/en/spell/streaming-markdown-stabilizer) |
| [`odometer-roll`](./skills/odometer-roll/SKILL.md) | **Odometer Roll**<br/><sub>里程表滚数</sub> | Computes directional per-column carry/borrow step plans (wrapping 9->0 forward without rewinding) and emits accessible tabular-nums Odometer Roll components in React, CSS, and TypeScript. | [Live Demo](https://spelltip.com/en/spell/odometer-roll) |
| [`dither-dissolve`](./skills/dither-dissolve/SKILL.md) | **Dither Dissolve**<br/><sub>拜耳抖动转场</sub> | Generates phase-locked 4×4 Bayer ordered-dither SVG data-URI masks, synchronized frontier pixel spark overlays, CSS steps(N, end) keyframes, and zero-JS React transition wrappers. | [Live Demo](https://spelltip.com/en/spell/dither-dissolve) |

### CH. III · Game Feel · 游戏手感 (21)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`coyote-time`](./skills/coyote-time/SKILL.md) | **Coyote Time**<br/><sub>土狼时间</sub> | Converts coyote-time grace windows between ms and frames and generates double-jump-safe Coyote Time controllers for TypeScript, Unity C#, and Godot GDScript. | [Live Demo](https://spelltip.com/en/spell/coyote-time) |
| [`hitstop`](./skills/hitstop/SKILL.md) | **Hitstop**<br/><sub>顿帧</sub> | Calibrates combat impact hitstop freeze budgets (light/medium/heavy/parry) and generates unscaled-time micro-shake freeze controllers for TS, Unity, and Godot. | [Live Demo](https://spelltip.com/en/spell/hitstop) |
| [`impact-frame`](./skills/impact-frame/SKILL.md) | **Impact Frame**<br/><sub>冲击帧</sub> | Plans 1–3 frame high-contrast monochrome/inverted Impact Frame flashes synced inside Hitstop windows with photosensitivity cooldown guards. | [Live Demo](https://spelltip.com/en/spell/impact-frame) |
| [`squash-and-stretch`](./skills/squash-and-stretch/SKILL.md) | **Squash & Stretch**<br/><sub>挤压与拉伸</sub> | Solves exact constant-volume/area Squash & Stretch transforms (sx·sy = 1 in 2D, sx·sy·sz = 1 in 3D) anchored at the contact pivot. | [Live Demo](https://spelltip.com/en/spell/squash-and-stretch) |
| [`anticipation`](./skills/anticipation/SKILL.md) | **Anticipation**<br/><sub>蓄力预备</sub> | Computes exact 3-phase action frame budgets (Anticipation -> Action -> Follow-Through) with telegraph displacement and cancel-window state machines. | [Live Demo](https://spelltip.com/en/spell/anticipation) |
| [`jump-buffering`](./skills/jump-buffering/SKILL.md) | **Jump Buffering**<br/><sub>跳跃预输入</sub> | Generates a unified Jump Buffer + Coyote Time dual-timer platformer jump resolver for TypeScript, Unity C#, and Godot GDScript. | [Live Demo](https://spelltip.com/en/spell/jump-buffering) |
| [`variable-jump-height`](./skills/variable-jump-height/SKILL.md) | **Variable Jump Height**<br/><sub>可变跳高</sub> | Analytically solves exact jump launch velocity (v0), base gravity (g), low-jump cut gravity, and crisp fall gravity from designer-friendly maxHeight / minHeight / timeToApex. | [Live Demo](https://spelltip.com/en/spell/variable-jump-height) |
| [`corner-correction`](./skills/corner-correction/SKILL.md) | **Corner Correction**<br/><sub>边角修正</sub> | Computes outer/inner ceiling probe ray offsets and generates pixel-stepped lateral Corner Correction nudge solvers that preserve upward jump momentum. | [Live Demo](https://spelltip.com/en/spell/corner-correction) |
| [`camera-dead-zone`](./skills/camera-dead-zone/SKILL.md) | **Camera Dead Zone**<br/><sub>镜头死区</sub> | Generates 2D platformer Camera Dead-Zone + directional look-ahead + framerate-independent exponential smoothing (1 - exp(-λ·dt)) for TS, Unity, and Godot. | [Live Demo](https://spelltip.com/en/spell/camera-dead-zone) |
| [`sprite-stacking`](./skills/sprite-stacking/SKILL.md) | **Sprite Stacking**<br/><sub>精灵堆叠</sub> | Generates a complete Canvas 2D pseudo-3D Sprite Stacking renderer (vertical layer offset + per-slice rotation + nearest-neighbor crispness) and starter SVG slice sheets. | [Live Demo](https://spelltip.com/en/spell/sprite-stacking) |
| [`frame-rate-independent-damping`](./skills/frame-rate-independent-damping/SKILL.md) | **Frame-Rate-Independent Damping**<br/><sub>帧率无关指数阻尼</sub> | Solves exact frame-rate-independent exponential decay constants (λ = ln(2) / halfLife), compares 30/60/120/144 FPS step factors, and exports TS / Unity C# / Godot. | [Live Demo](https://spelltip.com/en/spell/frame-rate-independent-damping) |
| [`trauma-based-screen-shake`](./skills/trauma-based-screen-shake/SKILL.md) | **Trauma-Based Screen Shake**<br/><sub>创伤值震屏</sub> | Computes Trauma^2 / Trauma^3 camera shake decay curves and exports smooth 1D Perlin noise screen shake implementations for TS, Unity C#, and Godot. | [Live Demo](https://spelltip.com/en/spell/trauma-based-screen-shake) |
| [`particle-burst`](./skills/particle-burst/SKILL.md) | **Particle Burst**<br/><sub>粒子迸发</sub> | Calibrates zero-GC fixed-capacity ring-buffer particle pools and generates surface-normal directional burst emitters with exponential drag and gravity for TS, Unity C#, and Godot. | [Live Demo](https://spelltip.com/en/spell/particle-burst) |
| [`smear-frames`](./skills/smear-frames/SKILL.md) | **Smear Frames**<br/><sub>涂抹残影帧</sub> | Computes procedural 1–2 frame polar crescent smear ribbon vertices and angular-velocity triggers for TypeScript Canvas, Unity C#, and Godot 4. | [Live Demo](https://spelltip.com/en/spell/smear-frames) |
| [`two-bone-inverse-kinematics`](./skills/two-bone-inverse-kinematics/SKILL.md) | **Two-Bone Inverse Kinematics**<br/><sub>双骨反向动力学</sub> | Solves exact O(1) Law of Cosines hip/knee angles, reach clamping, and knee joint coordinates for TypeScript, Unity C#, and Godot 4. | [Live Demo](https://spelltip.com/en/spell/two-bone-inverse-kinematics) |
| [`apex-hang`](./skills/apex-hang/SKILL.md) | **Apex Hang**<br/><sub>顶点滞空</sub> | Calibrates 3-phase jump gravity (1.0g rise, anti-gravity apex band, snappy fast-fall) and exports TS Canvas, Unity C# (Y-up), and Godot 4 GDScript code. | [Live Demo](https://spelltip.com/en/spell/apex-hang) |
| [`bitmask-autotiling`](./skills/bitmask-autotiling/SKILL.md) | **Bitmask Autotiling**<br/><sub>位掩码自动拼接</sub> | Generates exact 4-bit (16-tile) or corner-gated 8-bit Blob (47-tile) O(1) TILE_LUT lookup tables and incremental 3x3 neighborhood updaters for TS, Unity C# (Y-up), and Godot 4. | [Live Demo](https://spelltip.com/en/spell/bitmask-autotiling) |
| [`greedy-meshing`](./skills/greedy-meshing/SKILL.md) | **Greedy Meshing**<br/><sub>贪婪网格合并</sub> | Runs real 6-axis Naive Face Culling vs. Greedy Meshing on architectural/parametric voxel chunks, verifies exact surface-area conservation, and generates production Three.js TS, Unity C#, and Godot 4 mesh builders. | [Live Demo](https://spelltip.com/en/spell/greedy-meshing) |
| [`voxel-dda-raycasting`](./skills/voxel-dda-raycasting/SKILL.md) | **Voxel DDA Raycasting**<br/><sub>体素 DDA 光线步进</sub> | Executes real 3D Amanatides & Woo Voxel DDA traversal vs. naive fixed-step raymarching to detect thin-wall leaks, exact face normals, and step counts, and emits production TS, GLSL, WGSL, and Unity C# voxel DDA raycasters. | [Live Demo](https://spelltip.com/en/spell/voxel-dda-raycasting) |
| [`voxelization`](./skills/voxelization/SKILL.md) | **Voxelization**<br/><sub>体素化</sub> | Bakes 2D stacked pixel slices (coupe/keep/ship) or Wavefront .obj meshes into a single 6-neighbor hidden-face-culled 3D voxel mesh, benchmarking draw-call (-92%) and overdraw reductions while exporting TS/Three.js, Unity C#, Godot GDScript, or baked .obj geometry. | [Live Demo](https://spelltip.com/en/spell/voxelization) |
| [`isometric-pixel-art`](./skills/isometric-pixel-art/SKILL.md) | **Isometric Pixel Art**<br/><sub>等距像素画</sub> | Audits 2:1 dimetric pixel edges vs. 30° floating-point jaggies, computes exact integer projection, inverse mouse-picking & Painter Algorithm sort order, and exports TypeScript/Canvas, Unity C#, Godot GDScript, or crisp pixel-art SVG dioramas. | [Live Demo](https://spelltip.com/en/spell/isometric-pixel-art) |

### CH. IV · Architecture · 前端架构 (2)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`unidirectional-data-flow`](./skills/unidirectional-data-flow/SKILL.md) | **Unidirectional Data Flow**<br/><sub>单向数据流</sub> | Audits React/TS codebases for bidirectional useEffect state-sync loops and scaffolds strict Action -> Pure Reducer -> Derived Selectors modules. | [Live Demo](https://spelltip.com/en/spell/unidirectional-data-flow) |
| [`url-as-state`](./skills/url-as-state/SKILL.md) | **URL as State**<br/><sub>URL 即状态</sub> | Compiles a concise field schema into a type-safe URLSearchParams parser/serializer with default-omission, validation, and pushState/replaceState policies. | [Live Demo](https://spelltip.com/en/spell/url-as-state) |

### CH. V · Visual Styles · 视觉风格 (7)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`neo-brutalism`](./skills/neo-brutalism/SKILL.md) | **Neo-Brutalism**<br/><sub>新粗野主义</sub> | Generates crisp 0px-blur Neo-Brutalism CSS tokens, press-translation button states, and verifies WCAG AA contrast ratios mathematically. | [Live Demo](https://spelltip.com/en/spell/neo-brutalism) |
| [`swiss-style`](./skills/swiss-style/SKILL.md) | **Swiss Style**<br/><sub>瑞士国际主义</sub> | Computes a mathematical International Typographic Style modular type scale, baseline-snapped line heights, and asymmetrical 12-column hairline grid tokens. | [Live Demo](https://spelltip.com/en/spell/swiss-style) |
| [`editorial-layout`](./skills/editorial-layout/SKILL.md) | **Editorial**<br/><sub>杂志排版风</sub> | Computes print-monograph reading measure (58–70ch), high-contrast serif/mono scale, drop-cap geometry, and generous reading margins in paper or dark obsidian themes. | [Live Demo](https://spelltip.com/en/spell/editorial-layout) |
| [`retro-terminal`](./skills/retro-terminal/SKILL.md) | **Retro Terminal**<br/><sub>复古终端</sub> | Generates authentic phosphor CRT palettes (amber P3, green P1, ice phosphor), GPU-cheap scanline overlays, bloom glows, and reduced-motion flicker guards. | [Live Demo](https://spelltip.com/en/spell/retro-terminal) |
| [`glassmorphism`](./skills/glassmorphism/SKILL.md) | **Glassmorphism**<br/><sub>毛玻璃拟态</sub> | Generates calibrated frosted Glassmorphism CSS (directional translucent gradient + backdrop-filter blur/saturate + top specular rim + @supports fallback). | [Live Demo](https://spelltip.com/en/spell/glassmorphism) |
| [`liquid-glass`](./skills/liquid-glass/SKILL.md) | **Liquid Glass**<br/><sub>液态玻璃</sub> | Generates optical Liquid Glass CSS + SVG feTurbulence/feDisplacementMap refraction filters + Fresnel dual-rim specular highlights with automatic Safari/Firefox fallback. | [Live Demo](https://spelltip.com/en/spell/liquid-glass) |
| [`ditherpunk`](./skills/ditherpunk/SKILL.md) | **Ditherpunk**<br/><sub>1-Bit 抖动美学</sub> | Generates true-binary 1-bit Ditherpunk CSS tokens, SVG Bayer 25%/50%/75% dot-matrix tiles, 50% checkerboard dithered drop shadows, 1-bit pinstripe titlebars, integer-scaled bitmap pixel typography rules, and WCAG contrast verification across Obsidian, Mac 1984, and Playdate presets. | [Live Demo](https://spelltip.com/en/spell/ditherpunk) |

### CH. VI · Video & Motion · 视频动效 (6)

| Skill | Term | Executable Capability | Interactive Sandbox |
| :--- | :--- | :--- | :--- |
| [`kinetic-typography`](./skills/kinetic-typography/SKILL.md) | **Kinetic Typography**<br/><sub>动态排版快剪</sub> | Computes exact BPM-locked Remotion <Sequence> frame schedules, masked baseline reveal spring configs, polarity-inversion cut indices, and typography tokens. | [Live Demo](https://spelltip.com/en/spell/kinetic-typography) |
| [`saas-3d-camera-pan`](./skills/saas-3d-camera-pan/SKILL.md) | **SaaS 3D Camera Pan**<br/><sub>产品界面 3D 运镜</sub> | Solves exact Remotion 3D camera-rig translateX/translateY focus compensation, safe-margin bounds, and cubic-Bezier virtual cursor paths for zoomed SaaS UI demos. | [Live Demo](https://spelltip.com/en/spell/saas-3d-camera-pan) |
| [`vox-explainer`](./skills/vox-explainer/SKILL.md) | **Vox Explainer**<br/><sub>杂志拼贴解说风</sub> | Generates deterministic 12fps Posterize-Time step formulas, 3-frame Boiling Line SVG path offsets, Vox newsprint/highlighter palettes with contrast verification, and clip-path wipe timing. | [Live Demo](https://spelltip.com/en/spell/vox-explainer) |
| [`3b1b-blackboard`](./skills/3b1b-blackboard/SKILL.md) | **3B1B Blackboard**<br/><sub>黑板数学推演风</sub> | Outputs verified Manim/3Blue1Brown semantic color tokens, strictly non-overlapping write->morph->highlight frame schedules, and smooth SVG stroke-dashoffset formulas. | [Live Demo](https://spelltip.com/en/spell/3b1b-blackboard) |
| [`data-storytelling`](./skills/data-storytelling/SKILL.md) | **Data Storytelling**<br/><sub>动态数据叙事</sub> | Normalizes chart series, calculates 4-frame staggered spring entrances, injects an explicit 24-frame Dramatic Hold at the inflection point, and computes safe Callout Pin coordinates. | [Live Demo](https://spelltip.com/en/spell/data-storytelling) |
| [`match-cut`](./skills/match-cut/SKILL.md) | **Match Cut**<br/><sub>匹配剪辑</sub> | Solves monotonically decelerating Remotion Graphic Match Cut / Logo Match Cut frame schedules, validates 3-color contrast & center-emblem polarity, rotates 24 authentic viral visual archetypes, and synthesizes a full 4-layer cut-locked PCM WAV BGM track (pentatonic marimba + 808 sub-bass + sweeping synth pad + lockup chord). | [Live Demo](https://spelltip.com/en/spell/match-cut) |

---

## Repository Structure

```text
SpellTip/skills/
├── README.md
├── LICENSE
├── catalog.json                         # Machine-readable manifest of all skills & scripts
├── .claude-plugin/
│   └── marketplace.json                 # Optional plugin marketplace manifest
└── skills/
    ├── spelltip/                        # Master router + multilingual lookup + codebase auditor
    ├── squircle/                        # SKILL.md + scripts/generate.mjs + references/spec.md
    ├── progressive-blur/
    ├── spring-overshoot/
    └── ... (68 total specialized skills, 1:1 synced with spelltip.com)
```

---

## Sync & Maintenance

This repository is deterministically generated and verified from the canonical [SpellTip](https://spelltip.com) spell registry. Every release executes an automated smoke test across every single bundled `scripts/*.mjs` CLI before publishing.

- Interactive Web Catalog: [spelltip.com](https://spelltip.com) · [中文版](https://spelltip.com/zh)
- Chrome New Tab Extension: [Chrome Web Store](https://chromewebstore.google.com/detail/jbhojlimdiecloljnneefejbpolhnpoi)
- Follow updates on X: [@spelltip](https://x.com/spelltip)
