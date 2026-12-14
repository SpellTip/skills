#!/usr/bin/env node
/**
 * SpellTip · Optical Alignment (#216) Centroid & Overshoot Calculator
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

function computeOptical(shape, size, fontSize) {
  switch (shape) {
    case 'play-triangle': {
      // Equilateral right-pointing triangle: centroid lies at 1/3 width from left base,
      // while bounding-box center lies at 1/2 width -> optical shift = (1/2 - 1/3) = +1/6 of triangle width,
      // typically scaled by ~0.5 for inside circular button (~8.3% of icon width).
      const iconWidth = size * 0.44;
      const offsetPx = Number((iconWidth * 0.12).toFixed(2));
      const offsetPct = 8.33;
      return {
        shape,
        reason: 'Equilateral triangle centroid is at x = 1/3 w instead of bounding-box 1/2 w.',
        offsetXpx: offsetPx,
        offsetXpctOfIcon: offsetPct,
        css: `.play-btn {
  display: inline-grid;
  place-items: center;
  width: ${size}px;
  height: ${size}px;
  border-radius: 9999px;
}
.play-btn > svg {
  transform: translateX(${offsetPx}px); /* +${offsetPct}% optical centroid compensation */
}
[dir="rtl"] .play-btn > svg {
  transform: translateX(${-offsetPx}px) scaleX(-1);
}`,
      };
    }
    case 'chevron': {
      const offsetPx = Number((size * 0.04).toFixed(2));
      return {
        shape,
        reason: 'Arrowhead / chevron visual weight concentrates toward the open tips.',
        offsetXpx: offsetPx,
        css: `.chevron-btn > svg {
  transform: translateX(${offsetPx}px);
}`,
      };
    }
    case 'circle-vs-square': {
      const overshootPx = Number((size * 0.045).toFixed(2));
      const circleDiameter = Number((size + overshootPx * 2).toFixed(2));
      return {
        shape,
        reason: 'Curved shapes touch cap/baseline at a single tangent point, appearing ~4.5% smaller than squares.',
        squareSizePx: size,
        opticalCircleSizePx: circleDiameter,
        overshootPerSidePx: overshootPx,
        css: `.icon-square { width: ${size}px; height: ${size}px; }
.icon-circle {
  width: ${circleDiameter}px;
  height: ${circleDiameter}px;
  margin: -${overshootPx}px; /* Optical overshoot keeps layout box identical */
}`,
      };
    }
    case 'cap-height-icon': {
      // Typical Latin cap-height is ~0.72em with descender space pushing geometric center slightly below cap midpoint.
      const shiftY = Number((-fontSize * 0.045).toFixed(2));
      const iconSize = Number((fontSize * 0.95).toFixed(2));
      return {
        shape,
        reason: 'Font bounding boxes include descenders, pulling flex center below uppercase/numeral optical center.',
        fontSizePx: fontSize,
        recommendedIconPx: iconSize,
        offsetYpx: shiftY,
        css: `.inline-label {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  font-size: ${fontSize}px;
}
.inline-label > svg {
  width: ${iconSize}px;
  height: ${iconSize}px;
  transform: translateY(${shiftY}px);
}`,
      };
    }
    default:
      throw new Error(`Unknown shape: ${shape}`);
  }
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --shape <kind>     play-triangle | chevron | circle-vs-square | cap-height-icon (default: play-triangle)
  --size <px>        Container or square icon size in px (default: 48)
  --font-size <px>   Font size for cap-height-icon mode (default: 16)
  --json             Output structured JSON
`);
    return;
  }

  const shape = strFlag(flags, 'shape', 'play-triangle', [
    'play-triangle',
    'chevron',
    'circle-vs-square',
    'cap-height-icon',
  ]);
  const size = numFlag(flags, 'size', 48, 8, 512);
  const fontSize = numFlag(flags, 'font-size', 16, 10, 128);

  const result = computeOptical(shape, size, fontSize);
  if (flags.json) {
    console.log(JSON.stringify({ spell: 'optical-alignment', ...result }, null, 2));
    return;
  }
  console.log(`/* ${result.reason} */\n${result.css}`);
}

main();
