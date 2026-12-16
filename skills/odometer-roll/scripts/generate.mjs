#!/usr/bin/env node
/**
 * SpellTip · Odometer Roll (#309) Directional Carry Planner & Accessible Component Generator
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

const HELP = `SpellTip Odometer Roll — Directional Carry Planner & Accessible Component Generator

Usage:
  node scripts/generate.mjs [--from 999] [--to 1000] [--digits 6] [--stagger-ms 36] [--duration-ms 420] [--format react|css|ts|json] [--json]
`;

function computeCarryPlan(fromVal, toVal, minDigits, staggerMs) {
  const fromInt = Math.max(0, Math.round(fromVal));
  const toInt = Math.max(0, Math.round(toVal));
  const cols = Math.max(minDigits, String(fromInt).length, String(toInt).length);
  const fromStr = String(fromInt).padStart(cols, '0');
  const toStr = String(toInt).padStart(cols, '0');
  const delta = toInt - fromInt;
  const direction = delta > 0 ? 1 : delta < 0 ? -1 : 0;

  const columns = new Array(cols);
  let rolledCount = 0;
  for (let col = cols - 1; col >= 0; col--) {
    const oldD = Number(fromStr[col]);
    const newD = Number(toStr[col]);
    const changed = oldD !== newD && direction !== 0;
    const signedSteps = !changed
      ? 0
      : direction > 0
        ? (newD - oldD + 10) % 10
        : -((oldD - newD + 10) % 10);
    const delayMs = changed ? rolledCount * staggerMs : 0;
    if (changed) rolledCount += 1;
    columns[col] = { column: col, fromDigit: oldD, toDigit: newD, changed, signedSteps, delayMs };
  }

  return { from: fromInt, to: toInt, delta, direction, cols, rolledColumns: rolledCount, columns };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const fromVal = Math.round(numFlag(flags, 'from', 999, 0, 99999999));
  const toVal = Math.round(numFlag(flags, 'to', 1000, 0, 99999999));
  const digits = Math.round(numFlag(flags, 'digits', 6, 2, 8));
  const staggerMs = Math.round(numFlag(flags, 'stagger-ms', 36, 0, 120));
  const durationMs = Math.round(numFlag(flags, 'duration-ms', 420, 140, 1000));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'react', ['react', 'css', 'ts', 'json']);

  const plan = computeCarryPlan(fromVal, toVal, digits, staggerMs);

  const css = `.odometer {
  display: inline-flex;
  align-items: baseline;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}
.odometer-slot {
  display: inline-block;
  height: 1lh;
  width: 1ch;
  overflow: hidden;
  mask-image: linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%);
}
.odometer-strip {
  display: flex;
  flex-direction: column;
  will-change: transform;
}
.odometer-digit {
  height: 1lh;
  display: flex;
  align-items: center;
  justify-content: center;
}
@media (prefers-reduced-motion: reduce) {
  .odometer-strip { transition: none !important; animation: none !important; }
}`;

  const ts = `export interface OdometerColumnStep {
  column: number;
  fromDigit: number;
  toDigit: number;
  changed: boolean;
  signedSteps: number; // +1 for 9->0 carry, -1 for 0->9 borrow
  delayMs: number;
  track: number[]; // Top-to-bottom sequence along travel direction
}

export function computeOdometerSteps(
  prevValue: number,
  nextValue: number,
  minDigits = ${digits},
  staggerMs = ${staggerMs},
): OdometerColumnStep[] {
  const prev = Math.max(0, Math.round(prevValue));
  const next = Math.max(0, Math.round(nextValue));
  const cols = Math.max(minDigits, String(prev).length, String(next).length);
  const pStr = String(prev).padStart(cols, '0');
  const nStr = String(next).padStart(cols, '0');
  const dir = next > prev ? 1 : next < prev ? -1 : 0;
  const out: OdometerColumnStep[] = new Array(cols);
  let rolled = 0;

  for (let col = cols - 1; col >= 0; col--) {
    const oldD = Number(pStr[col]);
    const newD = Number(nStr[col]);
    const changed = oldD !== newD && dir !== 0;
    const signedSteps = !changed
      ? 0
      : dir > 0
        ? (newD - oldD + 10) % 10
        : -((oldD - newD + 10) % 10);
    const delayMs = changed ? rolled * staggerMs : 0;
    if (changed) rolled += 1;

    const absSteps = Math.abs(signedSteps);
    const track: number[] = [];
    const startDigit = signedSteps >= 0 ? oldD : newD;
    for (let s = 0; s <= absSteps; s++) track.push((startDigit + s) % 10);
    out[col] = { column: col, fromDigit: oldD, toDigit: newD, changed, signedSteps, delayMs, track };
  }
  return out;
}`;

  const react = `import { useEffect, useLayoutEffect, useRef } from 'react';

function OdometerSlot({
  fromDigit,
  toDigit,
  signedSteps,
  delayMs,
  durationMs = ${durationMs},
}: {
  fromDigit: number;
  toDigit: number;
  signedSteps: number;
  delayMs: number;
  durationMs?: number;
}) {
  const stripRef = useRef<HTMLSpanElement>(null);
  const absSteps = Math.abs(signedSteps);
  const startDigit = signedSteps >= 0 ? fromDigit : toDigit;
  const track = Array.from({ length: absSteps + 1 }, (_, i) => (startDigit + i) % 10);

  useLayoutEffect(() => {
    const el = stripRef.current;
    if (!el || absSteps === 0) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const fromPct = signedSteps > 0 ? 0 : -(absSteps / (absSteps + 1)) * 100;
    const toPct = signedSteps > 0 ? -(absSteps / (absSteps + 1)) * 100 : 0;
    const anim = el.animate(
      [
        { transform: 'translate3d(0, ' + fromPct + '%, 0)' },
        { transform: 'translate3d(0, ' + toPct + '%, 0)' },
      ],
      { duration: durationMs, delay: delayMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
    );
    return () => anim.cancel();
  }, [fromDigit, toDigit, signedSteps, absSteps, delayMs, durationMs]);

  const restPct = signedSteps > 0 ? -(absSteps / (absSteps + 1)) * 100 : 0;
  return (
    <span className="inline-block h-[1lh] w-[1ch] overflow-hidden align-top">
      <span
        ref={stripRef}
        className="flex flex-col will-change-transform"
        style={{ transform: 'translate3d(0, ' + restPct + '%, 0)' }}
      >
        {track.map((d, idx) => (
          <span key={idx} className="flex h-[1lh] items-center justify-center">{d}</span>
        ))}
      </span>
    </span>
  );
}

export function OdometerRoll({ value, minDigits = ${digits} }: { value: number; minDigits?: number }) {
  const curr = Math.max(0, Math.round(value));
  const prevRef = useRef(curr);
  const prev = prevRef.current;
  useEffect(() => { prevRef.current = curr; }, [curr]);

  const cols = Math.max(minDigits, String(prev).length, String(curr).length);
  const pStr = String(prev).padStart(cols, '0');
  const nStr = String(curr).padStart(cols, '0');
  const dir = curr > prev ? 1 : curr < prev ? -1 : 0;
  let rolled = 0;
  const slots = new Array(cols);
  for (let i = cols - 1; i >= 0; i--) {
    const oldD = Number(pStr[i]);
    const newD = Number(nStr[i]);
    const changed = oldD !== newD && dir !== 0;
    const signedSteps = !changed ? 0 : dir > 0 ? (newD - oldD + 10) % 10 : -((oldD - newD + 10) % 10);
    const delayMs = changed ? rolled * ${staggerMs} : 0;
    if (changed) rolled += 1;
    slots[i] = { i, oldD, newD, signedSteps, delayMs };
  }

  return (
    <span className="inline-flex font-mono tabular-nums" aria-label={curr.toLocaleString()}>
      <span className="sr-only" aria-live="polite">{curr.toLocaleString()}</span>
      <span aria-hidden="true" className="inline-flex">
        {slots.map((s) => (
          <OdometerSlot key={s.i} fromDigit={s.oldD} toDigit={s.newD} signedSteps={s.signedSteps} delayMs={s.delayMs} />
        ))}
      </span>
    </span>
  );
}`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'odometer-roll',
      plan,
      durationMs,
      staggerMs,
      css,
      ts,
      react,
    }, null, 2));
    return;
  }

  if (format === 'css') {
    console.log(css);
    return;
  }
  if (format === 'ts') {
    console.log(ts);
    return;
  }
  console.log(react);
}

main();
