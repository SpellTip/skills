#!/usr/bin/env node
/**
 * SpellTip · Safe Triangle Submenu (#313) Geometry Tester & Hook Generator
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

function sign2D(p1, p2, p3) {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

function pointInTriangle(pt, a, b, c) {
  const d1 = sign2D(pt, a, b);
  const d2 = sign2D(pt, b, c);
  const d3 = sign2D(pt, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function submenuVertices(side, rect, tol) {
  if (side === 'left') {
    return [
      { x: rect.right, y: rect.top - tol },
      { x: rect.right, y: rect.bottom + tol },
    ];
  }
  if (side === 'bottom') {
    return [
      { x: rect.left - tol, y: rect.top },
      { x: rect.right + tol, y: rect.top },
    ];
  }
  return [
    { x: rect.left, y: rect.top - tol },
    { x: rect.left, y: rect.bottom + tol },
  ];
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --side <dir>         Submenu placement: right | left | bottom (default: right)
  --grace-ms <ms>      Max dwell timeout before unlocking sibling row (default: 240)
  --tolerance-px <px>  Submenu corner padding in px (default: 8)
  --test-point <x,y>   Test whether point (x,y) falls in sample corridor (anchor 120,80 -> rect 200..360 x 40..220)
  --format <type>      ts | react | json (default: ts)
  --json               Alias for --format json
`);
    return;
  }

  const side = strFlag(flags, 'side', 'right', ['right', 'left', 'bottom']);
  const graceMs = Math.round(numFlag(flags, 'grace-ms', 240, 80, 600));
  const tol = numFlag(flags, 'tolerance-px', 8, 0, 32);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'ts', ['ts', 'react', 'json']);

  let testResult = null;
  if (flags['test-point']) {
    const [tx, ty] = String(flags['test-point']).split(',').map(Number);
    const anchor = { x: 120, y: 80 };
    const sampleRect = { left: 200, right: 360, top: 40, bottom: 220 };
    const [v1, v2] = submenuVertices(side, sampleRect, tol);
    const inside = pointInTriangle({ x: tx, y: ty }, anchor, v1, v2);
    testResult = { point: { x: tx, y: ty }, anchor, vertices: [v1, v2], insideSafeTriangle: inside };
  }

  const ts = `export interface Point { readonly x: number; readonly y: number; }
export interface Rect { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number; }

function crossSign(p1: Point, p2: Point, p3: Point): number {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

export function isPointInSafeTriangle(
  cursor: Point,
  anchor: Point,
  submenuRect: Rect,
  side: 'right' | 'left' | 'bottom' = '${side}',
  tolerancePx = ${tol},
): boolean {
  const b: Point =
    side === 'left'
      ? { x: submenuRect.right, y: submenuRect.top - tolerancePx }
      : side === 'bottom'
        ? { x: submenuRect.left - tolerancePx, y: submenuRect.top }
        : { x: submenuRect.left, y: submenuRect.top - tolerancePx };
  const c: Point =
    side === 'left'
      ? { x: submenuRect.right, y: submenuRect.bottom + tolerancePx }
      : side === 'bottom'
        ? { x: submenuRect.right + tolerancePx, y: submenuRect.top }
        : { x: submenuRect.left, y: submenuRect.bottom + tolerancePx };

  const d1 = crossSign(cursor, anchor, b);
  const d2 = crossSign(cursor, b, c);
  const d3 = crossSign(cursor, c, anchor);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

export function createSafeSubmenuController(graceMs = ${graceMs}) {
  let anchor: Point | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  return {
    recordOrigin(pt: Point) { anchor = pt; },
    shouldDeferSwitch(cursor: Point, submenuRect: Rect, onExpire: () => void): boolean {
      if (!anchor) return false;
      const inCorridor = isPointInSafeTriangle(cursor, anchor, submenuRect);
      if (timer) { clearTimeout(timer); timer = null; }
      if (!inCorridor) return false;
      timer = setTimeout(() => { anchor = null; onExpire(); }, graceMs);
      return true;
    },
    clear() {
      anchor = null;
      if (timer) { clearTimeout(timer); timer = null; }
    },
  };
}`;

  const react = `import { useCallback, useRef } from 'react';
// Pair with isPointInSafeTriangle from the TS module above
export function useSafeSubmenu(graceMs = ${graceMs}) {
  const anchorRef = useRef<{ x: number; y: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  const onParentPointerMove = useCallback((e: React.PointerEvent) => {
    anchorRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const clearGrace = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return { anchorRef, timerRef, graceMs, onParentPointerMove, clearGrace };
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'safe-triangle-submenu', side, graceMs, tolerancePx: tol, testResult, ts, react }, null, 2));
    return;
  }
  if (testResult) {
    console.log(`/* Test point (${testResult.point.x}, ${testResult.point.y}) -> insideSafeTriangle=${testResult.insideSafeTriangle} */`);
  }
  console.log(format === 'react' ? react : ts);
}

main();
