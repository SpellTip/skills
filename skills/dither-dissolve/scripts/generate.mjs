#!/usr/bin/env node
/**
 * SpellTip · Dither Dissolve (#345) Phase-Locked 4×4 Bayer Curtain Mask & Transition Generator
 */

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      flags.help = true;
      continue;
    }
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const eq = token.indexOf('=');
    if (eq !== -1) {
      flags[token.slice(2, eq)] = token.slice(eq + 1);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next;
      i++;
    } else {
      flags[key] = true;
    }
  }
  return { flags, positional };
}

function numFlag(flags, key, fallback, min = -Infinity, max = Infinity) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const parsed = Number(flags[key]);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value for --${key}: ${flags[key]}`);
  }
  return Math.min(max, Math.max(min, parsed));
}

function strFlag(flags, key, fallback, allowed) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const val = String(flags[key]).trim();
  if (allowed && !allowed.includes(val)) {
    throw new Error(`Invalid value for --${key}: "${val}". Expected one of: ${allowed.join(', ')}`);
  }
  return val;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const RAMP_LEVELS_ON = [
  15, 14, 13, 12, 12, 11, 10, 9, 8, 8, 8, 7, 6, 5, 4, 4, 4, 3, 2, 2, 1, 1,
];
const RAMP_LEVELS_OFF = [...RAMP_LEVELS_ON].reverse();
const ROW_STAGGER = [0, -1, 1, 0];

const HELP = `SpellTip Dither Dissolve — Phase-Locked 4x4 Bayer Curtain Mask & Transition Generator

Usage:
  node scripts/generate.mjs [--cell-px 4] [--steps 34] [--duration-ms 540] [--spark-color "#F5A623"] [--format css|react|json] [--json]

Options:
  --cell-px <px>        Logical pixel cell size in px (default: 4 -> 16px Bayer tile period)
  --steps <n>           Phase-locked CSS steps(N, end) count (default: 34)
  --duration-ms <ms>    Transition duration in milliseconds (default: 540)
  --spark-color <hex>   Core frontier spark color (default: #F5A623)
  --format <type>       css | react | json (default: css)
  --json                Alias for --format json
`;

function clampLevel(level) {
  return Math.max(1, Math.min(15, level));
}

function toSvgDataUrl(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function buildMaskAndSparks({ cellPx, wingTiles, sparkColor }) {
  const tilePx = cellPx * 4;
  const wingPx = wingTiles * tilePx;
  const rampPx = RAMP_LEVELS_ON.length * tilePx;
  const maskWidth = wingPx * 2 + rampPx;
  const maskHeight = ROW_STAGGER.length * tilePx;

  const makeMask = (direction) => {
    const levels = direction === 'on' ? RAMP_LEVELS_ON : RAMP_LEVELS_OFF;
    const solidX = direction === 'on' ? 0 : wingPx + rampPx;
    const parts = [];

    for (let rowIdx = 0; rowIdx < ROW_STAGGER.length; rowIdx++) {
      const rowY = rowIdx * tilePx;
      const stagger = ROW_STAGGER[rowIdx];
      for (let colIdx = 0; colIdx < levels.length; colIdx++) {
        const tileX = wingPx + colIdx * tilePx;
        const threshold = clampLevel(levels[colIdx] + stagger);
        for (let by = 0; by < 4; by++) {
          const bayerRow = BAYER_4X4[by];
          const y = rowY + by * cellPx;
          for (let bx = 0; bx < 4; bx++) {
            if (bayerRow[bx] < threshold) {
              parts.push(`M${tileX + bx * cellPx} ${y}h${cellPx}v${cellPx}h-${cellPx}z`);
            }
          }
        }
      }
    }

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${maskWidth}" height="${maskHeight}" viewBox="0 0 ${maskWidth} ${maskHeight}" shape-rendering="crispEdges">` +
      `<rect x="${solidX}" y="0" width="${wingPx}" height="${maskHeight}" fill="#fff"/>` +
      `<path fill="#fff" d="${parts.join('')}"/>` +
      `</svg>`;
    return toSvgDataUrl(svg);
  };

  const makeSparks = (direction) => {
    const levels = direction === 'on' ? RAMP_LEVELS_ON : RAMP_LEVELS_OFF;
    const coreParts = [];
    const outerParts = [];

    for (let rowIdx = 0; rowIdx < ROW_STAGGER.length; rowIdx++) {
      const rowY = rowIdx * tilePx;
      const stagger = ROW_STAGGER[rowIdx];
      for (let colIdx = 0; colIdx < levels.length; colIdx++) {
        const tileX = wingPx + colIdx * tilePx;
        const threshold = clampLevel(levels[colIdx] + stagger);
        const inCore = colIdx >= 6 && colIdx <= 15;
        const inOuter = (colIdx >= 3 && colIdx <= 5) || (colIdx >= 16 && colIdx <= 18);
        if (!inCore && !inOuter) continue;

        for (let by = 0; by < 4; by++) {
          const bayerRow = BAYER_4X4[by];
          const y = rowY + by * cellPx;
          for (let bx = 0; bx < 4; bx++) {
            if (bayerRow[bx] === threshold) {
              const cmd = `M${tileX + bx * cellPx} ${y}h${cellPx}v${cellPx}h-${cellPx}z`;
              if (inCore) coreParts.push(cmd);
              else outerParts.push(cmd);
            }
          }
        }
      }
    }

    const coreColor = direction === 'on' ? sparkColor : '#EDE9DC';
    const coreOpacity = direction === 'on' ? '0.68' : '0.52';
    const outerColor = '#D4A359';
    const outerOpacity = direction === 'on' ? '0.38' : '0.32';

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${maskWidth}" height="${maskHeight}" viewBox="0 0 ${maskWidth} ${maskHeight}" shape-rendering="crispEdges">` +
      (outerParts.length > 0 ? `<path fill="${outerColor}" fill-opacity="${outerOpacity}" d="${outerParts.join('')}"/>` : '') +
      (coreParts.length > 0 ? `<path fill="${coreColor}" fill-opacity="${coreOpacity}" d="${coreParts.join('')}"/>` : '') +
      `</svg>`;
    return toSvgDataUrl(svg);
  };

  return {
    tilePx,
    wingPx,
    rampPx,
    maskWidth,
    maskHeight,
    maskOn: makeMask('on'),
    maskOff: makeMask('off'),
    sparksOn: makeSparks('on'),
    sparksOff: makeSparks('off'),
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const cellPx = Math.round(numFlag(flags, 'cell-px', 4, 1, 12));
  const steps = Math.round(numFlag(flags, 'steps', 34, 8, 120));
  const durationMs = Math.round(numFlag(flags, 'duration-ms', 540, 120, 4000));
  const rawSpark = typeof flags['spark-color'] === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(flags['spark-color'].trim())
    ? flags['spark-color'].trim()
    : '#F5A623';
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'react', 'json']);

  const rampTiles = RAMP_LEVELS_ON.length; // 22
  const targetTotalTiles = 68; // 46 wing + 22 ramp -> 1088px at 4px cell
  const stepTiles = Math.max(1, Math.round(targetTotalTiles / steps));
  const totalTravelTiles = Math.max(rampTiles + 22, steps * stepTiles);
  // Guarantee exact divisibility of travelPx by steps * tilePx for 100% phase lock
  const alignedSteps = Math.round(totalTravelTiles / stepTiles);
  const wingTiles = totalTravelTiles - rampTiles;

  const built = buildMaskAndSparks({ cellPx, wingTiles, sparkColor: rawSpark });
  const stepPx = stepTiles * built.tilePx;
  const travelPx = alignedSteps * stepPx;

  const css = `/* Phase-locked 4x4 Bayer Dither Dissolve (${cellPx}px cell, ${built.tilePx}px period, ${alignedSteps} steps × ${stepPx}px = ${travelPx}px) */
@keyframes dither-dissolve-reveal-on {
  0% { mask-position: -${travelPx}px 0; -webkit-mask-position: -${travelPx}px 0; }
  100% { mask-position: 0px 0; -webkit-mask-position: 0px 0; }
}

@keyframes dither-dissolve-reveal-off {
  0% { mask-position: calc(100% + ${travelPx}px) 0; -webkit-mask-position: calc(100% + ${travelPx}px) 0; }
  100% { mask-position: calc(100% + 0px) 0; -webkit-mask-position: calc(100% + 0px) 0; }
}

@keyframes dither-dissolve-sparks-on {
  0% { background-position: -${travelPx}px 0; }
  100% { background-position: 0px 0; }
}

@keyframes dither-dissolve-sparks-off {
  0% { background-position: calc(100% + ${travelPx}px) 0; }
  100% { background-position: calc(100% + 0px) 0; }
}

.dither-dissolve-reveal-on {
  mask-image: ${built.maskOn};
  -webkit-mask-image: ${built.maskOn};
  mask-repeat: repeat-y;
  -webkit-mask-repeat: repeat-y;
  mask-size: ${built.maskWidth}px ${built.maskHeight}px;
  -webkit-mask-size: ${built.maskWidth}px ${built.maskHeight}px;
  animation: dither-dissolve-reveal-on ${durationMs}ms steps(${alignedSteps}, end) forwards;
  will-change: mask-position;
}

.dither-dissolve-reveal-off {
  mask-image: ${built.maskOff};
  -webkit-mask-image: ${built.maskOff};
  mask-repeat: repeat-y;
  -webkit-mask-repeat: repeat-y;
  mask-size: ${built.maskWidth}px ${built.maskHeight}px;
  -webkit-mask-size: ${built.maskWidth}px ${built.maskHeight}px;
  animation: dither-dissolve-reveal-off ${durationMs}ms steps(${alignedSteps}, end) forwards;
  will-change: mask-position;
}

.dither-dissolve-sparks-on {
  background-image: ${built.sparksOn};
  background-repeat: repeat-y;
  background-size: ${built.maskWidth}px ${built.maskHeight}px;
  image-rendering: pixelated;
  animation: dither-dissolve-sparks-on ${durationMs}ms steps(${alignedSteps}, end) forwards;
  will-change: background-position;
}

.dither-dissolve-sparks-off {
  background-image: ${built.sparksOff};
  background-repeat: repeat-y;
  background-size: ${built.maskWidth}px ${built.maskHeight}px;
  image-rendering: pixelated;
  animation: dither-dissolve-sparks-off ${durationMs}ms steps(${alignedSteps}, end) forwards;
  will-change: background-position;
}

@media (prefers-reduced-motion: reduce) {
  .dither-dissolve-reveal-on,
  .dither-dissolve-reveal-off,
  .dither-dissolve-sparks-on,
  .dither-dissolve-sparks-off {
    animation: none !important;
    mask-image: none !important;
    -webkit-mask-image: none !important;
  }
}`;

  const react = `import { useState, type ReactNode } from 'react';
// Pair with the generated .dither-dissolve-* CSS classes above.

export function DitherDissolveTransition({
  active,
  sceneA,
  sceneB,
}: {
  active: boolean;
  sceneA: ReactNode;
  sceneB: ReactNode;
}) {
  const [prevActive, setPrevActive] = useState(active);
  const [wiping, setWiping] = useState(false);

  if (active !== prevActive) {
    setPrevActive(active);
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    setWiping(!reduced);
  }

  return (
    <div className="relative grid overflow-hidden">
      {(!active || wiping) && (
        <div
          onAnimationEnd={!active && wiping ? () => setWiping(false) : undefined}
          className={
            wiping
              ? active
                ? 'pointer-events-none col-start-1 row-start-1 z-0'
                : 'dither-dissolve-reveal-off col-start-1 row-start-1 z-10'
              : 'col-start-1 row-start-1'
          }
        >
          {sceneA}
        </div>
      )}
      {(active || wiping) && (
        <div
          onAnimationEnd={active && wiping ? () => setWiping(false) : undefined}
          className={
            wiping
              ? !active
                ? 'pointer-events-none col-start-1 row-start-1 z-0'
                : 'dither-dissolve-reveal-on col-start-1 row-start-1 z-10'
              : 'col-start-1 row-start-1'
          }
        >
          {sceneB}
        </div>
      )}
      {wiping && (
        <div
          aria-hidden="true"
          className={
            'pointer-events-none absolute inset-0 z-20 ' +
            (active ? 'dither-dissolve-sparks-on' : 'dither-dissolve-sparks-off')
          }
        />
      )}
    </div>
  );
}`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'dither-dissolve',
      cellPx,
      tilePx: built.tilePx,
      steps: alignedSteps,
      stepPx,
      travelPx,
      phaseLocked: stepPx % built.tilePx === 0 && travelPx === alignedSteps * stepPx,
      maskWidth: built.maskWidth,
      maskHeight: built.maskHeight,
      rowStagger: ROW_STAGGER,
      durationMs,
      sparkColor: rawSpark,
      maskOn: built.maskOn,
      maskOff: built.maskOff,
      sparksOn: built.sparksOn,
      sparksOff: built.sparksOff,
      css,
      react,
    }, null, 2));
    return;
  }

  console.log(format === 'react' ? react : css);
}

main();
