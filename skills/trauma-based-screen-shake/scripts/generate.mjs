#!/usr/bin/env node
/**
 * SpellTip · Trauma-Based Screen Shake (#115) Envelope Solver & Engine Code Generator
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
  --decay <rate>     Linear trauma decay per second (default: 1.2)
  --power <2|3>      Non-linear exponent 2 or 3 (default: 2)
  --max-px <px>      Max X/Y pixel offset at trauma=1 (default: 14)
  --max-deg <deg>    Max roll angle in degrees at trauma=1 (default: 2.0)
  --engine <target>  ts | unity | godot (default: ts)
  --json             Output structured JSON
`);
    return;
  }

  const decay = numFlag(flags, 'decay', 1.2, 0.3, 4.0);
  const power = Math.round(numFlag(flags, 'power', 2, 2, 3));
  const maxPx = numFlag(flags, 'max-px', 14, 2, 64);
  const maxDeg = numFlag(flags, 'max-deg', 2.0, 0, 8);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const fullDurationSec = Number((1 / decay).toFixed(2));
  const code = engine === 'unity'
    ? `trauma = Mathf.Max(0f, trauma - ${decay.toFixed(1)}f * Time.deltaTime);\nfloat shake = Mathf.Pow(trauma, ${power}f);\nfloat ox = (Mathf.PerlinNoise(1f, Time.time * 20f) * 2f - 1f) * ${maxPx}f * shake;\nfloat oy = (Mathf.PerlinNoise(2f, Time.time * 20f) * 2f - 1f) * ${maxPx}f * shake;\nfloat rot = (Mathf.PerlinNoise(3f, Time.time * 20f) * 2f - 1f) * ${maxDeg.toFixed(1)}f * shake;`
    : engine === 'godot'
      ? `trauma = maxf(0.0, trauma - ${decay.toFixed(1)} * delta)\nvar shake := pow(trauma, ${power})\ncamera.offset = Vector2(noise.get_noise_2d(1.0, t), noise.get_noise_2d(2.0, t)) * ${maxPx}.0 * shake\ncamera.rotation_degrees = noise.get_noise_2d(3.0, t) * ${maxDeg.toFixed(1)} * shake`
      : `trauma = Math.max(0, trauma - ${decay.toFixed(1)} * dt);\nconst shake = Math.pow(trauma, ${power});\nconst offsetX = noise1D(1, time * 20) * ${maxPx} * shake;\nconst offsetY = noise1D(2, time * 20) * ${maxPx} * shake;\nconst rotationDeg = noise1D(3, time * 20) * ${maxDeg.toFixed(1)} * shake;`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'trauma-based-screen-shake', decay, power, maxPx, maxDeg, fullDurationSec, engine, code }, null, 2));
    return;
  }
  console.log(code);
}

main();
