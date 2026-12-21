#!/usr/bin/env node
/**
 * SpellTip · Kinetic Typography (#901) Remotion Beat-Schedule & Spring Generator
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

const THEMES = {
  apple: { bg: '#111111', fg: '#F5F5F7', accent: '#D9261C', invBg: '#F5F5F7', invFg: '#111111' },
  obsidian: { bg: '#141413', fg: '#E6E2D3', accent: '#D4A359', invBg: '#E6E2D3', invFg: '#141413' },
  swiss: { bg: '#F6F4EE', fg: '#141414', accent: '#D9261C', invBg: '#D9261C', invFg: '#F6F4EE' },
};

function printHelp() {
  console.log(`SpellTip · Kinetic Typography (#901)

Usage:
  node scripts/generate.mjs [options]

Options:
  --bpm <number>             Tempo in BPM (default: 120)
  --fps <number>             Composition FPS (default: 30)
  --beats-per-line <number>  Beats allocated to each line (default: 2)
  --lines <csv>              Comma-separated copy beats
  --theme <apple|obsidian|swiss>  Color theme (default: apple)
  --json                     Output structured JSON
  --help                     Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const bpm = numFlag(flags, 'bpm', 120, 60, 240);
  const fps = numFlag(flags, 'fps', 30, 24, 60);
  const beatsPerLine = numFlag(flags, 'beats-per-line', 2, 1, 8);
  const themeName = strFlag(flags, 'theme', 'apple', Object.keys(THEMES));
  const rawLines = strFlag(flags, 'lines', 'NAME THE,SPELL.,SHIP IN ONE SHOT.,ZERO FADES.');
  const lines = rawLines.split(',').map((s) => s.trim()).filter(Boolean);

  const exactFramesPerBeat = (60 / bpm) * fps;
  const climaxIdx = Math.max(0, lines.length - 2);

  const sequences = lines.map((text, idx) => {
    const startBeat = idx * beatsPerLine;
    const endBeat = (idx + 1) * beatsPerLine;
    const from = Math.round(startBeat * exactFramesPerBeat);
    const to = Math.round(endBeat * exactFramesPerBeat);
    const durationInFrames = Math.max(1, to - from);
    const driftFrames = Number((from - startBeat * exactFramesPerBeat).toFixed(3));
    return {
      index: idx,
      text,
      from,
      durationInFrames,
      polarityInverted: idx === climaxIdx,
      scalePunch: idx === 1 ? 1.12 : 1,
      beatDriftFrames: driftFrames,
    };
  });

  const totalFrames = sequences.reduce((sum, s) => sum + s.durationInFrames, 0);
  const springConfig = { damping: 15, stiffness: 240, mass: 0.8 };
  const typography = { letterSpacing: '-0.04em', lineHeight: 0.92, fontWeight: 800, viewportFillPct: 75 };
  const palette = THEMES[themeName];

  const payload = {
    spell: 'kinetic-typography',
    bpm,
    fps,
    exactFramesPerBeat: Number(exactFramesPerBeat.toFixed(3)),
    totalFrames,
    durationSeconds: Number((totalFrames / fps).toFixed(2)),
    theme: themeName,
    palette,
    typography,
    springConfig,
    sequences,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Kinetic Typography Schedule · ${bpm} BPM @ ${fps}fps (${totalFrames} frames / ${payload.durationSeconds}s)`);
  console.log(`Theme: ${themeName} | Spring: damping=${springConfig.damping}, stiffness=${springConfig.stiffness}, mass=${springConfig.mass}\n`);
  for (const seq of sequences) {
    const tag = seq.polarityInverted ? ' [POLARITY INVERT]' : '';
    console.log(`  <Sequence from={${seq.from}} durationInFrames={${seq.durationInFrames}}> "${seq.text}"${tag}</Sequence>`);
  }
}

main();
