#!/usr/bin/env node
/**
 * SpellTip · Variable Jump Height (#102) Analytical Jump Kinematics Solver
 * Equations: g = 2 * H_max / t_apex^2, v0 = 2 * H_max / t_apex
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
  --max-height <units>    Full-hold apex height in px or meters (default: 128)
  --min-height <units>    Short-tap minimum jump height (default: 48)
  --time-to-apex <sec>    Time to reach full apex in seconds (default: 0.36)
  --fall-multiplier <x>   Heavier downward gravity multiplier (default: 1.65)
  --engine <target>       ts | unity | godot (default: ts)
  --json                  Output structured JSON
`);
    return;
  }

  const maxH = numFlag(flags, 'max-height', 128, 0.5, 2000);
  const minH = numFlag(flags, 'min-height', Math.min(48, maxH * 0.45), 0.2, maxH * 0.9);
  const tApex = numFlag(flags, 'time-to-apex', 0.36, 0.12, 1.5);
  const fallMult = numFlag(flags, 'fall-multiplier', 1.65, 1.0, 3.5);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const gravity = Number(((2 * maxH) / (tApex * tApex)).toFixed(2));
  const jumpVelocity = Number(((2 * maxH) / tApex).toFixed(2));
  const lowJumpMult = Number((maxH / minH).toFixed(2));
  const fallTimeSec = Number((Math.sqrt((2 * maxH) / (gravity * fallMult))).toFixed(3));
  const terminalVel = Number((jumpVelocity * 1.45).toFixed(2));

  const snippets = {
    ts: `// Solved analytically for maxH=${maxH}, minH=${minH}, tApex=${tApex}s (descent=${fallTimeSec}s)
export const JUMP_PHYSICS = {
  jumpVelocity: ${jumpVelocity},     // apply negative in Y-down Canvas (-jumpVelocity)
  baseGravity: ${gravity},
  fallMultiplier: ${fallMult},
  lowJumpMultiplier: ${lowJumpMult},
  apexThreshold: ${Number((jumpVelocity * 0.12).toFixed(2))},
  apexGravityMult: 0.65,
  maxFallSpeed: ${terminalVel},
} as const;

export function stepJumpVertical(vy: number, dt: number, jumpHeld: boolean, yUp = false): number {
  const dir = yUp ? -1 : 1; // gravity sign (+1 for Canvas Y-down, -1 for Y-up)
  const ascending = yUp ? vy > 0 : vy < 0;
  let gMult = 1;
  if (Math.abs(vy) < JUMP_PHYSICS.apexThreshold) gMult = JUMP_PHYSICS.apexGravityMult;
  else if (!ascending) gMult = JUMP_PHYSICS.fallMultiplier;
  else if (!jumpHeld) gMult = JUMP_PHYSICS.lowJumpMultiplier;

  const nextVy = vy + dir * JUMP_PHYSICS.baseGravity * gMult * dt;
  return yUp
    ? Math.max(-JUMP_PHYSICS.maxFallSpeed, nextVy)
    : Math.min(JUMP_PHYSICS.maxFallSpeed, nextVy);
}`,
    unity: `// Solved analytically for maxH=${maxH}, minH=${minH}, tApex=${tApex}s (Y-up)
public static class JumpKinematics
{
    public const float JumpVelocity = ${jumpVelocity}f;
    public const float BaseGravity = ${gravity}f;
    public const float FallMultiplier = ${fallMult}f;
    public const float LowJumpMultiplier = ${lowJumpMult}f;
    public const float MaxFallSpeed = ${terminalVel}f;

    public static float StepVy(float vy, float dt, bool jumpHeld)
    {
        float mult = vy < 0f ? FallMultiplier : (!jumpHeld ? LowJumpMultiplier : 1f);
        return Mathf.Max(-MaxFallSpeed, vy - BaseGravity * mult * dt);
    }
}`,
    godot: `# Solved analytically for maxH=${maxH}, minH=${minH}, tApex=${tApex}s (Godot 2D Y-down)
const JUMP_VELOCITY := -${jumpVelocity}
const BASE_GRAVITY := ${gravity}
const FALL_MULT := ${fallMult}
const LOW_JUMP_MULT := ${lowJumpMult}
const MAX_FALL_SPEED := ${terminalVel}

func step_jump_vy(vy: float, delta: float, jump_held: bool) -> float:
	var mult := 1.0
	if vy > 0.0:
		mult = FALL_MULT
	elif not jump_held:
		mult = LOW_JUMP_MULT
	return minf(MAX_FALL_SPEED, vy + BASE_GRAVITY * mult * delta)`,
  };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'variable-jump-height',
      input: { maxHeight: maxH, minHeight: minH, timeToApexSec: tApex, fallMultiplier: fallMult },
      solved: { jumpVelocity, baseGravity: gravity, lowJumpMultiplier: lowJumpMult, descentSec: fallTimeSec, terminalVelocity: terminalVel },
      engine,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
