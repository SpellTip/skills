#!/usr/bin/env node
/**
 * SpellTip · Impact Frame (#111) Synced Frame Sequence & Shader Generator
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

const PALETTES = {
  bw: { bg: '#000000', fg: '#FFFFFF', accent: '#FFFFFF' },
  inverted: { bg: '#F7F5EE', fg: '#0B0B0A', accent: '#0B0B0A' },
  amber: { bg: '#10100F', fg: '#E6E2D3', accent: '#D4A359' },
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --frames <1..3>    Impact frame count at reference fps (default: 2)
  --fps <n>          Reference frame rate (default: 60)
  --cooldown-ms <ms> Photosensitivity cooldown between full flashes (default: 450)
  --palette <name>   bw | inverted | amber (default: bw)
  --engine <target>  ts | shader (default: ts)
  --json             Output structured JSON
`);
    return;
  }

  const frames = Math.round(numFlag(flags, 'frames', 2, 1, 3));
  const fps = numFlag(flags, 'fps', 60, 24, 240);
  const cooldownMs = Math.round(numFlag(flags, 'cooldown-ms', 450, 350, 2000));
  const palette = strFlag(flags, 'palette', 'bw', Object.keys(PALETTES));
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'shader']);
  const durationMs = Math.round((frames / fps) * 1000);
  const pal = PALETTES[palette];

  const timeline = Array.from({ length: frames }, (_, idx) => ({
    frame: idx,
    msOffset: Math.round((idx / fps) * 1000),
    mode: idx % 2 === 0 ? 'silhouette-negative' : 'silhouette-inverted',
    bg: idx % 2 === 0 ? pal.bg : pal.fg,
    fg: idx % 2 === 0 ? pal.fg : pal.bg,
  }));

  const ts = `// Impact Frame: ${frames} frames (${durationMs}ms @ ${fps}fps), cooldown ${cooldownMs}ms
export class ImpactFrameController {
  private remainingMs = 0;
  private lastFlashAt = -Infinity;
  private elapsedMs = 0;

  trigger(nowMs: number, reducedFlash = false): boolean {
    if (reducedFlash || nowMs - this.lastFlashAt < ${cooldownMs}) return false;
    this.lastFlashAt = nowMs;
    this.remainingMs = ${durationMs};
    this.elapsedMs = 0;
    return true;
  }

  step(dtMs: number): { active: boolean; inverted: boolean; bg: string; fg: string } {
    if (this.remainingMs <= 0) return { active: false, inverted: false, bg: '', fg: '' };
    this.remainingMs = Math.max(0, this.remainingMs - dtMs);
    const frameIndex = Math.floor(this.elapsedMs / ${(1000 / fps).toFixed(2)});
    this.elapsedMs += dtMs;
    const inverted = frameIndex % 2 === 1;
    return {
      active: true,
      inverted,
      bg: inverted ? '${pal.fg}' : '${pal.bg}',
      fg: inverted ? '${pal.bg}' : '${pal.fg}',
    };
  }
}`;

  const shader = `// Post-process Impact Frame 2-tone threshold (GLSL)
uniform float uImpactActive;   // 0.0 or 1.0
uniform float uImpactInvert;   // alternates 0.0 / 1.0 per impact frame
vec3 applyImpactFrame(vec3 color) {
  if (uImpactActive < 0.5) return color;
  float lum = dot(color, vec3(0.299, 0.587, 0.114));
  float bw = step(0.42, lum);
  return vec3(mix(bw, 1.0 - bw, uImpactInvert));
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'impact-frame', frames, durationMs, cooldownMs, palette: pal, timeline, code: engine === 'shader' ? shader : ts }, null, 2));
    return;
  }
  console.log(engine === 'shader' ? shader : ts);
}

main();
