#!/usr/bin/env node
/**
 * SpellTip · Apex Hang (#104) 3-Phase Jump Gravity & Hang-Time Solver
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

const HELP = `SpellTip Apex Hang — 3-Phase Jump Gravity & Hang-Time Solver

Usage:
  node scripts/generate.mjs [--gravity 1480] [--jump-vy 475] [--apex-threshold 82] [--apex-scale 0.38] [--apex-vx-boost 1.24] [--fall-scale 1.48] [--engine ts|unity|godot] [--json]
`;

function gdFloat(n) {
  return Number.isInteger(n) ? String(n) + '.0' : String(n);
}

function simulateJump(gravity, jumpSpeed, apexThreshold, apexScale, apexVxBoost, fallScale, useApexHang) {
  // Derive an analytical upper bound on flight time so low-gravity jumps never truncate mid-air
  const effectiveMinG = Math.max(1e-4, gravity * (useApexHang ? apexScale : 1));
  const maxTime = Math.max(4, (2 * jumpSpeed) / effectiveMinG * 1.6);
  const dt = Math.max(1 / 240, maxTime / 40000);
  let y = 0;
  let vy = -jumpSpeed;
  let x = 0;
  let t = 0;
  let peakY = 0;
  let apexMs = 0;
  let completed = false;
  while (t < maxTime) {
    const inApex = useApexHang && Math.abs(vy) < apexThreshold;
    const falling = useApexHang && vy >= apexThreshold;
    const g = inApex ? gravity * apexScale : falling ? gravity * fallScale : gravity;
    const vx = inApex ? apexVxBoost : 1;
    vy += g * dt;
    y += vy * dt;
    x += vx * dt;
    t += dt;
    if (inApex) apexMs += dt * 1000;
    if (y < peakY) peakY = y;
    if (y >= 0 && vy > 0) {
      completed = true;
      break;
    }
  }
  return {
    completed,
    airMs: Math.round(t * 1000),
    apexBandMs: Math.round(apexMs),
    peakHeight: Number((-peakY).toFixed(2)),
    reachFactor: Number(x.toFixed(4)),
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const gravity = numFlag(flags, 'gravity', 1480, 1, 10000);
  const rawJump = numFlag(flags, 'jump-vy', 475, -5000, 5000);
  const jumpSpeed = Math.max(1, Math.abs(rawJump));
  const apexThreshold = numFlag(flags, 'apex-threshold', 82, 0.2, 1000);
  const apexScale = numFlag(flags, 'apex-scale', 0.38, 0.15, 0.95);
  const apexVxBoost = numFlag(flags, 'apex-vx-boost', 1.24, 1, 1.8);
  const fallScale = numFlag(flags, 'fall-scale', 1.48, 1, 3);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const baseline = simulateJump(gravity, jumpSpeed, apexThreshold, apexScale, apexVxBoost, fallScale, false);
  const enhanced = simulateJump(gravity, jumpSpeed, apexThreshold, apexScale, apexVxBoost, fallScale, true);
  const extraReachPct = Number((((enhanced.reachFactor / Math.max(0.0001, baseline.reachFactor)) - 1) * 100).toFixed(1));

  const snippets = {
    ts: `// TypeScript (Y-down Canvas) — Apex Hang 3-Phase Jump Physics (+ ${extraReachPct}% reach, ${enhanced.apexBandMs}ms apex window)
export interface ApexJumpState {
  vx: number;
  vy: number;
  grounded: boolean;
}

export function stepApexHang(state: ApexJumpState, inputDir: number, baseSpeed: number, dt: number): void {
  if (state.grounded) return;
  const isAtApex = Math.abs(state.vy) < ${apexThreshold};
  const isFalling = state.vy >= ${apexThreshold};
  const gScale = isAtApex ? ${apexScale} : isFalling ? ${fallScale} : 1;
  state.vy += ${gravity} * gScale * dt;

  const airSpeed = baseSpeed * (isAtApex ? ${apexVxBoost} : 1);
  const airAccel = isAtApex ? 14 : 8;
  state.vx += (inputDir * airSpeed - state.vx) * (1 - Math.exp(-airAccel * dt));
}`,
    unity: `// Unity C# (Y-up) — Apex Hang 3-Phase Jump Physics (${enhanced.apexBandMs}ms apex band, ${fallScale}x fast-fall)
public void StepApexHang(ref Vector2 velocity, bool grounded, float inputX, float baseSpeed, float dt)
{
    if (grounded) return;
    bool isAtApex = Mathf.Abs(velocity.y) < ${apexThreshold}f;
    bool isFalling = velocity.y <= -${apexThreshold}f;
    float gScale = isAtApex ? ${apexScale}f : (isFalling ? ${fallScale}f : 1f);
    velocity.y -= ${gravity}f * gScale * dt;

    float maxAirSpeed = baseSpeed * (isAtApex ? ${apexVxBoost}f : 1f);
    float accel = isAtApex ? 14f : 8f;
    velocity.x = Mathf.Lerp(velocity.x, inputX * maxAirSpeed, 1f - Mathf.Exp(-accel * dt));
}`,
    godot: `# Godot 4 GDScript (Y-down 2D) — Apex Hang 3-Phase Jump Physics (${enhanced.apexBandMs}ms apex band)
func step_apex_hang(vel: Vector2, grounded: bool, input_x: float, base_speed: float, dt: float) -> Vector2:
	if grounded:
		return vel
	var is_at_apex := absf(vel.y) < ${gdFloat(apexThreshold)}
	var is_falling := vel.y >= ${gdFloat(apexThreshold)}
	var g_scale := ${gdFloat(apexScale)} if is_at_apex else (${gdFloat(fallScale)} if is_falling else 1.0)
	vel.y += ${gdFloat(gravity)} * g_scale * dt
	var air_speed := base_speed * (${gdFloat(apexVxBoost)} if is_at_apex else 1.0)
	var air_accel := 14.0 if is_at_apex else 8.0
	vel.x = lerpf(vel.x, input_x * air_speed, 1.0 - exp(-air_accel * dt))
	return vel`,
  };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'apex-hang',
      gravity,
      jumpSpeed,
      apexThreshold,
      apexScale,
      apexVxBoost,
      fallScale,
      baseline,
      enhanced,
      extraReachPct,
      engine,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
