#!/usr/bin/env node
/**
 * SpellTip · 3B1B Blackboard (#904) Manim Palette & Progressive Stroke Schedule Generator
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

const MANIM_PALETTE = {
  blackboard: '#0B0E14',
  grid: 'rgba(88, 196, 221, 0.14)',
  ink: '#E6E2D3',
  blue: '#58C4DD',
  amber: '#F4D03F',
  emerald: '#83C167',
  coral: '#FC6255',
};

function printHelp() {
  console.log(`SpellTip · 3B1B Blackboard (#904)

Usage:
  node scripts/generate.mjs [options]

Options:
  --steps <number>   Number of causal proof stages (default: 4)
  --fps <number>     Composition FPS (default: 30)
  --palette <manim>  Color palette preset (default: manim)
  --json             Output structured JSON
  --help             Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const steps = numFlag(flags, 'steps', 4, 2, 10);
  const fps = numFlag(flags, 'fps', 30, 24, 60);
  strFlag(flags, 'palette', 'manim', ['manim']);

  const roles = ['draw-axes', 'draw-geometry', 'trace-projection', 'highlight-equation', 'morph-generalize'];
  const pauseFrames = Math.round(fps * 0.3);
  const stageFrames = Math.round(fps * 1.1);

  let cursor = 0;
  const schedule = [];
  for (let i = 0; i < steps; i++) {
    const startFrame = cursor;
    const endFrame = startFrame + stageFrames;
    schedule.push({
      step: i + 1,
      role: roles[i] ?? `stage-${i + 1}`,
      startFrame,
      endFrame,
      easing: 'inOutCubic',
      strokeFormula: `strokeDashoffset = pathLength * (1 - interpolate(frame, [${startFrame}, ${endFrame}], [0, 1]))`,
    });
    cursor = endFrame + pauseFrames;
  }

  const payload = {
    spell: '3b1b-blackboard',
    fps,
    totalFrames: cursor,
    durationSeconds: Number((cursor / fps).toFixed(2)),
    palette: MANIM_PALETTE,
    schedule,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`3B1B Blackboard Schedule · ${steps} causal stages @ ${fps}fps (${cursor} frames / ${payload.durationSeconds}s)`);
  for (const s of schedule) {
    console.log(`  Step ${s.step} [${s.role}] F${String(s.startFrame).padStart(3, '0')} -> F${String(s.endFrame).padStart(3, '0')} (${s.easing})`);
  }
}

main();
