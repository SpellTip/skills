#!/usr/bin/env node
/**
 * SpellTip · Data Storytelling (#905) Chart Choreography & Inflection Hold Generator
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

function printHelp() {
  console.log(`SpellTip · Data Storytelling (#905)

Usage:
  node scripts/generate.mjs [options]

Options:
  --values <csv>             Numeric data series (default: 18,29,44,118,152)
  --highlight-index <int>    0-based inflection index (default: 3)
  --fps <number>             Composition FPS (default: 30)
  --hold-frames <number>     Dramatic Hold frames at inflection (default: 24)
  --json                     Output structured JSON
  --help                     Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const raw = strFlag(flags, 'values', '18,29,44,118,152');
  const values = raw.split(',').map((n) => Number(n.trim())).filter((n) => Number.isFinite(n));
  if (values.length < 2) throw new Error('Provide at least 2 numeric values in --values');

  const fps = numFlag(flags, 'fps', 30, 24, 60);
  const holdFrames = numFlag(flags, 'hold-frames', 24, 12, 60);
  const highlightIdx = Math.min(values.length - 1, Math.max(0, Math.round(numFlag(flags, 'highlight-index', Math.max(0, values.length - 2)))));

  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const span = Math.max(1e-6, maxVal - minVal);
  const staggerFrames = 4;

  const plotW = 480;
  const plotH = 140;
  const points = values.map((v, idx) => {
    const x = Math.round(28 + (idx / (values.length - 1)) * plotW);
    const y = Math.round(148 - ((v - minVal) / span) * plotH);
    return {
      index: idx,
      value: v,
      normalized: Number(((v - minVal) / span).toFixed(3)),
      x,
      y,
      barStartFrame: idx * staggerFrames,
      isHeroInflection: idx === highlightIdx,
    };
  });

  const holdStartFrame = Math.round(fps * 1.85);
  const holdEndFrame = holdStartFrame + holdFrames;
  const finishFrame = holdEndFrame + Math.round(fps * 1.2);
  const heroPt = points[highlightIdx];
  const calloutX = Math.max(24, Math.min(310, heroPt.x - 220));
  const calloutY = Math.max(8, heroPt.y - 44);

  const payload = {
    spell: 'data-storytelling',
    fps,
    totalFrames: finishFrame + Math.round(fps * 0.4),
    staggerFrames,
    inflectionHold: {
      highlightIndex: highlightIdx,
      holdStartFrame,
      holdEndFrame,
      holdFrames,
      calloutPin: { x: calloutX, y: calloutY, width: 206, height: 38 },
    },
    styling: {
      heroColor: '#D4A359',
      comparisonOpacity: 0.28,
      counterCss: 'font-variant-numeric: tabular-nums;',
    },
    points,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Data Storytelling Choreography · ${values.length} pts @ ${fps}fps | Dramatic Hold F${holdStartFrame}..F${holdEndFrame} (${holdFrames}f)`);
  console.log(`Inflection #${highlightIdx} (value=${heroPt.value}) -> Callout Pin at (${calloutX}, ${calloutY})`);
}

main();
