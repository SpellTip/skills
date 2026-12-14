#!/usr/bin/env node
/**
 * SpellTip · Hysteresis (#406) Dual-Threshold Generator & Trace Simulator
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

function stepHysteresis(active, value, enter, exit) {
  if (enter >= exit) {
    if (!active && value >= enter) return true;
    if (active && value <= exit) return false;
    return active;
  }
  if (!active && value <= enter) return true;
  if (active && value >= exit) return false;
  return active;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --enter <n>           Threshold to activate state (default: 120)
  --exit <n>            Threshold to deactivate state (default: 60)
  --dwell-ms <ms>       Optional minimum dwell time between flips (default: 0)
  --simulate <csv>      Comma-separated sample trace to simulate (e.g. "40,90,125,100,55")
  --format <type>       ts | react | json (default: ts)
  --json                Alias for --format json
`);
    return;
  }

  const enter = numFlag(flags, 'enter', 120);
  const exit = numFlag(flags, 'exit', 60);
  const dwellMs = Math.round(numFlag(flags, 'dwell-ms', 0, 0, 5000));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'ts', ['ts', 'react', 'json']);

  if (enter === exit) {
    throw new Error('Hysteresis requires distinct --enter and --exit thresholds (dead-band > 0).');
  }

  const deadBand = Math.abs(enter - exit);
  let simulation = null;
  if (flags.simulate) {
    const samples = String(flags.simulate).split(',').map((s) => Number(s.trim())).filter(Number.isFinite);
    let active = false;
    simulation = samples.map((v, idx) => {
      const prev = active;
      active = stepHysteresis(active, v, enter, exit);
      return { step: idx, value: v, prev, next: active, flipped: prev !== active };
    });
  }

  const ts = `export interface HysteresisConfig {
  readonly enter: number;
  readonly exit: number;
  readonly dwellMs?: number;
}

export function createHysteresis(config: HysteresisConfig = { enter: ${enter}, exit: ${exit}, dwellMs: ${dwellMs} }) {
  const { enter, exit, dwellMs = 0 } = config;
  let active = false;
  let lastFlipAt = -Infinity;

  return {
    get state() { return active; },
    update(value: number, nowMs = performance.now()): boolean {
      const wantFlip =
        enter >= exit
          ? (!active && value >= enter) || (active && value <= exit)
          : (!active && value <= enter) || (active && value >= exit);
      if (wantFlip && nowMs - lastFlipAt >= dwellMs) {
        active = !active;
        lastFlipAt = nowMs;
      }
      return active;
    },
  };
}`;

  const react = `import { useEffect, useRef, useState } from 'react';

export function useScrollHysteresis(enter = ${enter}, exit = ${exit}) {
  const [compact, setCompact] = useState(false);
  const activeRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const next = activeRef.current ? y > exit : y >= enter;
      if (next !== activeRef.current) {
        activeRef.current = next;
        setCompact(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enter, exit]);

  return compact;
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'hysteresis', enter, exit, deadBand, dwellMs, simulation, ts, react }, null, 2));
    return;
  }
  if (simulation) {
    console.log(`/* Dead-band = ${deadBand} (enter=${enter}, exit=${exit}) */`);
    for (const row of simulation) {
      console.log(`  #${row.step} val=${row.value} -> ${row.next ? 'ON ' : 'OFF'}${row.flipped ? ' [FLIP]' : ''}`);
    }
    console.log('');
  }
  console.log(format === 'react' ? react : ts);
}

main();
