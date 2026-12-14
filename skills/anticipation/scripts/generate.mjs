#!/usr/bin/env node
/**
 * SpellTip · Anticipation (#109) 3-Phase Action Timing Planner & State Machine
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

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --total-ms <ms>         Total move duration in ms (default: 420)
  --ratio <a,b,c>         Phase weights anticipation,action,recovery (default: 0.25,0.20,0.55)
  --fps <n>               Reference frame rate (default: 60)
  --cancel-window-ms <ms> Early windup dodge-cancel allowance (default: 70)
  --engine <target>       ts | css (default: ts)
  --json                  Output structured JSON
`);
    return;
  }

  const totalMs = numFlag(flags, 'total-ms', 420, 80, 3000);
  const fps = numFlag(flags, 'fps', 60, 24, 240);
  const rawRatio = strFlag(flags, 'ratio', '0.25,0.20,0.55').split(',').map(Number);
  const sum = rawRatio.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0) || 1;
  const [rAnt, rAct, rRec] = rawRatio.map((v) => v / sum);
  const antMs = Math.round(totalMs * rAnt);
  const actMs = Math.round(totalMs * rAct);
  const recMs = Math.max(16, totalMs - antMs - actMs);
  const cancelMs = Math.min(antMs, Math.round(numFlag(flags, 'cancel-window-ms', Math.round(antMs * 0.7), 0, antMs)));
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'css']);

  const phases = {
    anticipation: { ms: antMs, frames: Number(((antMs / 1000) * fps).toFixed(1)), cancelableMs: cancelMs },
    action: { ms: actMs, frames: Number(((actMs / 1000) * fps).toFixed(1)) },
    recovery: { ms: recMs, frames: Number(((recMs / 1000) * fps).toFixed(1)) },
  };

  const ts = `export type ActionPhase = 'idle' | 'anticipation' | 'action' | 'recovery';

export const ACTION_TIMING = {
  anticipationSec: ${(antMs / 1000).toFixed(3)}, // ${antMs}ms (${phases.anticipation.frames}f @ ${fps}fps)
  cancelWindowSec: ${(cancelMs / 1000).toFixed(3)},
  actionSec: ${(actMs / 1000).toFixed(3)},       // ${actMs}ms (${phases.action.frames}f)
  recoverySec: ${(recMs / 1000).toFixed(3)},     // ${recMs}ms (${phases.recovery.frames}f)
} as const;

export class AnticipationAction {
  phase: ActionPhase = 'idle';
  elapsed = 0;

  start(): void {
    if (this.phase !== 'idle') return;
    this.phase = 'anticipation';
    this.elapsed = 0;
  }

  tryCancel(): boolean {
    if (this.phase === 'anticipation' && this.elapsed <= ACTION_TIMING.cancelWindowSec) {
      this.phase = 'idle';
      this.elapsed = 0;
      return true;
    }
    return false;
  }

  update(dt: number, onStrikeStart: () => void): ActionPhase {
    if (this.phase === 'idle') return this.phase;
    this.elapsed += dt;
    if (this.phase === 'anticipation' && this.elapsed >= ACTION_TIMING.anticipationSec) {
      this.phase = 'action';
      this.elapsed = 0;
      onStrikeStart();
    } else if (this.phase === 'action' && this.elapsed >= ACTION_TIMING.actionSec) {
      this.phase = 'recovery';
      this.elapsed = 0;
    } else if (this.phase === 'recovery' && this.elapsed >= ACTION_TIMING.recoverySec) {
      this.phase = 'idle';
      this.elapsed = 0;
    }
    return this.phase;
  }
}`;

  const antPct = Math.round((antMs / totalMs) * 100);
  const actPct = Math.round(((antMs + actMs) / totalMs) * 100);
  const css = `@keyframes anticipated-launch {
  0%           { transform: translateX(0) scale(1, 1); }
  ${antPct}%          { transform: translateX(-10px) scale(0.92, 1.08); } /* Windup opposite to motion */
  ${actPct}%          { transform: translateX(48px) scale(1.16, 0.86); }  /* Fast active burst */
  100%         { transform: translateX(42px) scale(1, 1); }              /* Settled follow-through */
}
.launch-el { animation: anticipated-launch ${totalMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'anticipation', totalMs, fps, phases, code: engine === 'css' ? css : ts }, null, 2));
    return;
  }
  console.log(engine === 'css' ? css : ts);
}

main();
