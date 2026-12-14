#!/usr/bin/env node
/**
 * SpellTip · Squash & Stretch (#117) Constant-Volume Deformation Solver & Generator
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

function solveDeformation(intensity, mode) {
  const stretchY = Number((1 + intensity).toFixed(4));
  const squashY = Number((1 / stretchY).toFixed(4));
  if (mode === '3d') {
    const stretchXZ = Number((1 / Math.sqrt(stretchY)).toFixed(4));
    const squashXZ = Number((1 / Math.sqrt(squashY)).toFixed(4));
    return {
      mode,
      launchStretch: { sx: stretchXZ, sy: stretchY, sz: stretchXZ, volume: Number((stretchXZ * stretchY * stretchXZ).toFixed(4)) },
      landSquash: { sx: squashXZ, sy: squashY, sz: squashXZ, volume: Number((squashXZ * squashY * squashXZ).toFixed(4)) },
    };
  }
  return {
    mode,
    launchStretch: { sx: Number((1 / stretchY).toFixed(4)), sy: stretchY, area: 1 },
    landSquash: { sx: Number((1 / squashY).toFixed(4)), sy: squashY, area: 1 },
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --intensity <0..0.6>  Peak deformation intensity (default: 0.25)
  --mode <dim>          2d | 3d (default: 2d)
  --engine <target>     ts | css | unity | godot (default: ts)
  --json                Output structured JSON
`);
    return;
  }

  const intensity = numFlag(flags, 'intensity', 0.25, 0.05, 0.65);
  const mode = strFlag(flags, 'mode', '2d', ['2d', '3d']);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'css', 'unity', 'godot']);
  const d = solveDeformation(intensity, mode);

  const snippets = {
    ts: `// Area-preserving 2D Squash & Stretch (sx * sy = 1), anchored at bottom-center pivot
export function volumeScale2D(stretchY: number): { sx: number; sy: number } {
  const sy = Math.max(0.45, Math.min(1.8, stretchY));
  return { sx: 1 / sy, sy };
}

export function recoverScale(currentSy: number, dt: number, lambda = 14): { sx: number; sy: number } {
  const nextSy = currentSy + (1 - currentSy) * (1 - Math.exp(-lambda * dt));
  return volumeScale2D(nextSy);
}
// Launch impulse: volumeScale2D(${d.launchStretch.sy}) -> sx=${d.launchStretch.sx}, sy=${d.launchStretch.sy}
// Landing squash: volumeScale2D(${d.landSquash.sy}) -> sx=${d.landSquash.sx}, sy=${d.landSquash.sy}`,
    css: `.elastic-sprite {
  transform-origin: bottom center;
  will-change: transform;
}
@keyframes land-squash {
  0%   { transform: scale(${d.launchStretch.sx}, ${d.launchStretch.sy}); }
  22%  { transform: scale(${d.landSquash.sx}, ${d.landSquash.sy}); }
  65%  { transform: scale(${Number((1 - intensity * 0.18).toFixed(3))}, ${Number((1 + intensity * 0.2).toFixed(3))}); }
  100% { transform: scale(1, 1); }
}`,
    unity: `// Constant-volume 3D/2D Squash & Stretch helper
public static Vector3 VolumePreservingScale(float sy, bool is3D = ${mode === '3d'})
{
    sy = Mathf.Clamp(sy, 0.5f, 1.75f);
    if (is3D) { float xz = 1f / Mathf.Sqrt(sy); return new Vector3(xz, sy, xz); }
    return new Vector3(1f / sy, sy, 1f);
}`,
    godot: `# Constant-volume 2D Squash & Stretch (pivot at bottom-center)
func volume_scale_2d(sy: float) -> Vector2:
	var clamped := clampf(sy, 0.5, 1.75)
	return Vector2(1.0 / clamped, clamped)`,
  };

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'squash-and-stretch', intensity, ...d, engine, code: snippets[engine] }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
