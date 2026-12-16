#!/usr/bin/env node
/**
 * SpellTip · Two-Bone Inverse Kinematics (#120) O(1) Law of Cosines Solver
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

const HELP = `SpellTip Two-Bone Inverse Kinematics — O(1) Law of Cosines Solver

Usage:
  node scripts/generate.mjs [--l1 44] [--l2 48] [--dx 34] [--dy 46] [--pole -1|1] [--engine ts|unity|godot] [--json]
`;

function gdFloat(n) {
  return Number.isInteger(n) ? String(n) + '.0' : String(n);
}

function solve2Bone(l1, l2, dx, dy, poleSide) {
  const eps = Math.min(l1, l2) * 1e-4;
  const minDist = Math.abs(l1 - l2) + eps;
  const maxDist = l1 + l2 - eps;
  const rawDist = Math.hypot(dx, dy);
  const dirX = rawDist < 1e-6 ? 0 : dx / rawDist;
  const dirY = rawDist < 1e-6 ? 1 : dy / rawDist;
  const d = Math.max(minDist, Math.min(maxDist, rawDist));
  const clamped = rawDist < minDist || rawDist > maxDist;
  const baseAngle = Math.atan2(dirY, dirX);
  const cosAlpha = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const hipAngle = baseAngle + poleSide * Math.acos(cosAlpha);
  const kneeX = Math.cos(hipAngle) * l1;
  const kneeY = Math.sin(hipAngle) * l1;
  const footX = dirX * d;
  const footY = dirY * d;
  return {
    clamped,
    d: Number(d.toFixed(4)),
    hipAngleDeg: Number(((hipAngle * 180) / Math.PI).toFixed(2)),
    kneeX: Number(kneeX.toFixed(3)),
    kneeY: Number(kneeY.toFixed(3)),
    footX: Number(footX.toFixed(3)),
    footY: Number(footY.toFixed(3)),
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const l1 = numFlag(flags, 'l1', 44, 0.05, 1000);
  const l2 = numFlag(flags, 'l2', 48, 0.05, 1000);
  const dx = numFlag(flags, 'dx', 34, -1000, 1000);
  const dy = numFlag(flags, 'dy', 46, -1000, 1000);
  const poleRaw = numFlag(flags, 'pole', -1, -1, 1);
  const poleSide = poleRaw >= 0 ? 1 : -1;
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const solved = solve2Bone(l1, l2, dx, dy, poleSide);

  const snippets = {
    ts: `// TypeScript — O(1) Analytic Two-Bone IK (L1=${l1}, L2=${l2}, pole=${poleSide})
export interface TwoBoneIkPose {
  readonly kneeX: number;
  readonly kneeY: number;
  readonly footX: number;
  readonly footY: number;
  readonly clamped: boolean;
}

export function solveTwoBoneIK(
  hipX: number,
  hipY: number,
  targetX: number,
  targetY: number,
  l1 = ${l1},
  l2 = ${l2},
  poleSide: 1 | -1 = ${poleSide},
): TwoBoneIkPose {
  const dx = targetX - hipX;
  const dy = targetY - hipY;
  const eps = Math.min(l1, l2) * 1e-4;
  const minDist = Math.abs(l1 - l2) + eps;
  const maxDist = l1 + l2 - eps;
  const rawDist = Math.hypot(dx, dy);
  const dirX = rawDist < 1e-6 ? 0 : dx / rawDist;
  const dirY = rawDist < 1e-6 ? 1 : dy / rawDist;
  const d = Math.max(minDist, Math.min(maxDist, rawDist));
  const clamped = rawDist < minDist || rawDist > maxDist;
  const baseAngle = Math.atan2(dirY, dirX);
  const cosAlpha = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const hipAngle = baseAngle + poleSide * Math.acos(cosAlpha);
  return {
    kneeX: hipX + Math.cos(hipAngle) * l1,
    kneeY: hipY + Math.sin(hipAngle) * l1,
    footX: hipX + dirX * d,
    footY: hipY + dirY * d,
    clamped,
  };
}`,
    unity: `// Unity C# — O(1) Analytic Two-Bone IK (L1=${l1}f, L2=${l2}f, pole=${poleSide})
public static void SolveTwoBoneIK(Vector2 hip, Vector2 target, out Vector2 knee, out Vector2 foot, float l1 = ${l1}f, float l2 = ${l2}f, float poleSide = ${poleSide}f)
{
    Vector2 delta = target - hip;
    float eps = Mathf.Min(l1, l2) * 1e-4f;
    float minDist = Mathf.Abs(l1 - l2) + eps;
    float maxDist = l1 + l2 - eps;
    float rawDist = delta.magnitude;
    Vector2 dir = rawDist < 1e-6f ? Vector2.down : delta / rawDist;
    float d = Mathf.Clamp(rawDist, minDist, maxDist);
    float baseAngle = Mathf.Atan2(dir.y, dir.x);
    float cosAlpha = Mathf.Clamp((l1 * l1 + d * d - l2 * l2) / (2f * l1 * d), -1f, 1f);
    float hipAngle = baseAngle + poleSide * Mathf.Acos(cosAlpha);
    knee = hip + new Vector2(Mathf.Cos(hipAngle), Mathf.Sin(hipAngle)) * l1;
    foot = hip + dir * d;
}`,
    godot: `# Godot 4 GDScript — O(1) Analytic Two-Bone IK (L1=${gdFloat(l1)}, L2=${gdFloat(l2)}, pole=${gdFloat(poleSide)})
func solve_two_bone_ik(hip: Vector2, target: Vector2, l1 := ${gdFloat(l1)}, l2 := ${gdFloat(l2)}, pole_side := ${gdFloat(poleSide)}) -> Dictionary:
	var delta := target - hip
	var eps := minf(l1, l2) * 0.0001
	var min_dist := absf(l1 - l2) + eps
	var max_dist := l1 + l2 - eps
	var raw_dist := delta.length()
	var dir := Vector2.DOWN if raw_dist < 0.000001 else delta / raw_dist
	var d := clampf(raw_dist, min_dist, max_dist)
	var base_angle := dir.angle()
	var cos_alpha := clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)
	var hip_angle := base_angle + pole_side * acos(cos_alpha)
	var knee := hip + Vector2(cos(hip_angle), sin(hip_angle)) * l1
	var foot := hip + dir * d
	return { "knee": knee, "foot": foot, "clamped": raw_dist != d }`,
  };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'two-bone-inverse-kinematics',
      l1,
      l2,
      dx,
      dy,
      poleSide,
      solved,
      engine,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
