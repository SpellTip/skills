#!/usr/bin/env node
/**
 * SpellTip · Vox Explainer (#903) 12fps Boiling Line & Editorial Collage Generator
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

function seededOffset(seed, idx, amp) {
  const x = Math.sin(seed * 12.9898 + idx * 78.233) * 43758.5453;
  return Number((((x - Math.floor(x)) * 2 - 1) * amp).toFixed(2));
}

function relLuminance(hex) {
  const clean = hex.replace('#', '');
  const nums = [0, 2, 4].map((o) => {
    const v = parseInt(clean.slice(o, o + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * nums[0] + 0.7152 * nums[1] + 0.0722 * nums[2];
}

function contrastRatio(a, b) {
  const l1 = relLuminance(a);
  const l2 = relLuminance(b);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function printHelp() {
  console.log(`SpellTip · Vox Explainer (#903)

Usage:
  node scripts/generate.mjs [options]

Options:
  --fps <number>        Composition FPS (default: 30)
  --posterize <number>  Target ink animation FPS (default: 12)
  --accent <hex>        Highlighter hex color (default: #F6D84E)
  --seed <number>       Deterministic boiling seed (default: 42)
  --json                Output structured JSON
  --help                Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const fps = numFlag(flags, 'fps', 30, 24, 60);
  const posterizeFps = numFlag(flags, 'posterize', 12, 6, 24);
  const accent = strFlag(flags, 'accent', '#F6D84E');
  const seed = numFlag(flags, 'seed', 42, 1, 9999);

  const paper = '#F4EFE6';
  const ink = '#1C1B18';
  const stepFrames = Number((fps / posterizeFps).toFixed(3));

  const boilingVariants = [0, 1, 2].map((v) => ({
    variant: v,
    dx: seededOffset(seed, v * 4 + 1, 1.4),
    dy: seededOffset(seed, v * 4 + 2, 1.4),
    rotateDeg: seededOffset(seed, v * 4 + 3, 0.45),
    arrowPath: `M ${(12 + seededOffset(seed, v * 5 + 1, 1.2)).toFixed(1)} ${(44 + seededOffset(seed, v * 5 + 2, 1.2)).toFixed(1)} C 24 18, 48 10, ${(74 + seededOffset(seed, v * 5 + 3, 1.2)).toFixed(1)} ${(14 + seededOffset(seed, v * 5 + 4, 1.2)).toFixed(1)}`,
  }));

  const payload = {
    spell: 'vox-explainer',
    timing: {
      fps,
      posterizeFps,
      stepFrames,
      formula: `const boilingVariant = Math.floor(frame / ${stepFrames}) % 3;`,
      highlighterWipeFrames: [Math.round(fps * 0.9), Math.round(fps * 2.2)],
    },
    palette: {
      paper,
      card: '#FCF9F2',
      ink,
      highlighter: accent,
      grainOpacity: 0.04,
    },
    contrast: {
      inkOnPaper: contrastRatio(ink, paper),
      inkOnHighlighter: /^#[0-9a-fA-F]{6}$/.test(accent) ? contrastRatio(ink, accent) : null,
    },
    boilingVariants,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Vox Explainer Spec · ${fps}fps -> ${posterizeFps}fps Boiling Line (step=${stepFrames}f)`);
  console.log(`Palette: paper=${paper}, ink=${ink}, highlighter=${accent} (contrast ${payload.contrast.inkOnPaper}:1 / ${payload.contrast.inkOnHighlighter}:1)`);
  console.log(`Formula: ${payload.timing.formula}`);
}

main();
