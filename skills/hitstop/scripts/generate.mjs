#!/usr/bin/env node
/**
 * SpellTip · Hitstop (#015) Impact Tier Planner & Unscaled Freeze Controller Generator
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

const TIERS = {
  light: { ms: 42, shakePx: 2, desc: 'Jab, chip hit, projectile graze' },
  medium: { ms: 75, shakePx: 4, desc: 'Standard slash, solid punch' },
  heavy: { ms: 118, shakePx: 7, desc: 'Finisher, crit, stagger break' },
  parry: { ms: 165, shakePx: 9, desc: 'Perfect parry, boss KO' },
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --tier <level>     light | medium | heavy | parry (default: medium)
  --ms <ms>          Override freeze duration in ms
  --shake-px <px>    Override target jitter amplitude in px
  --fps <n>          Reference frame rate (default: 60)
  --engine <target>  ts | unity | godot (default: ts)
  --format <type>    code | table | json (default: code)
  --json             Alias for --format json
`);
    return;
  }

  const tier = strFlag(flags, 'tier', 'medium', Object.keys(TIERS));
  const preset = TIERS[tier];
  const ms = numFlag(flags, 'ms', preset.ms, 16, 350);
  const shakePx = numFlag(flags, 'shake-px', preset.shakePx, 0, 24);
  const fps = numFlag(flags, 'fps', 60, 24, 240);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'code', ['code', 'table', 'json']);
  const sec = Number((ms / 1000).toFixed(4));
  const frames = Number(((ms / 1000) * fps).toFixed(1));

  const table = Object.entries(TIERS).map(([name, cfg]) => ({
    tier: name,
    ms: cfg.ms,
    framesAtFps: Number(((cfg.ms / 1000) * fps).toFixed(1)),
    shakePx: cfg.shakePx,
    useCase: cfg.desc,
  }));

  const snippets = {
    ts: `// Hitstop (${tier}): ${ms}ms (~${frames}f @ ${fps}fps), micro-shake ${shakePx}px
export class HitstopController {
  private remainingSec = 0;
  private shakeAmp = 0;

  trigger(durationSec = ${sec}, shakePx = ${shakePx}): void {
    this.remainingSec = Math.max(this.remainingSec, durationSec);
    this.shakeAmp = Math.max(this.shakeAmp, shakePx);
  }

  /** Returns simulation delta (0 while frozen) + unscaled micro-shake offset. */
  step(realDt: number): { simDt: number; frozen: boolean; shakeX: number; shakeY: number } {
    if (this.remainingSec <= 0) {
      return { simDt: realDt, frozen: false, shakeX: 0, shakeY: 0 };
    }
    this.remainingSec = Math.max(0, this.remainingSec - realDt);
    const phase = Math.sin(this.remainingSec * 190);
    const shakeX = Number((phase * this.shakeAmp).toFixed(2));
    const shakeY = Number((Math.cos(this.remainingSec * 230) * this.shakeAmp * 0.6).toFixed(2));
    return { simDt: 0, frozen: true, shakeX, shakeY };
  }
}`,
    unity: `// Hitstop (${tier}): ${ms}ms using unscaledDeltaTime
public class HitstopController : MonoBehaviour
{
    private float _remaining;
    public bool IsFrozen => _remaining > 0f;

    public void Trigger(float durationSec = ${sec}f) => _remaining = Mathf.Max(_remaining, durationSec);

    public float StepSimulationDelta(float realUnscaledDt)
    {
        if (_remaining <= 0f) return realUnscaledDt;
        _remaining = Mathf.Max(0f, _remaining - realUnscaledDt);
        return 0f; // Freeze actors while keeping camera/VFX/input buffer alive
    }
}`,
    godot: `# Hitstop (${tier}): ${ms}ms (~${frames}f @ ${fps}fps)
var _hitstop_remaining: float = 0.0

func trigger_hitstop(duration_sec: float = ${sec}) -> void:
	_hitstop_remaining = maxf(_hitstop_remaining, duration_sec)

func step_sim_delta(real_delta: float) -> float:
	if _hitstop_remaining <= 0.0:
		return real_delta
	_hitstop_remaining = maxf(0.0, _hitstop_remaining - real_delta)
	return 0.0`,
  };

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'hitstop', tier, ms, seconds: sec, frames, shakePx, table, code: snippets[engine] }, null, 2));
    return;
  }
  if (format === 'table') {
    console.log(`Hitstop Budget Table (@ ${fps}fps):`);
    for (const row of table) {
      console.log(`  ${row.tier.padEnd(7)} | ${String(row.ms).padStart(3)}ms (${String(row.framesAtFps).padStart(4)}f) | shake ${row.shakePx}px | ${row.useCase}`);
    }
    return;
  }
  console.log(snippets[engine]);
}

main();
