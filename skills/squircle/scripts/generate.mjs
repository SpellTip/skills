#!/usr/bin/env node
/**
 * SpellTip · Squircle (#217) Superellipse Path, SVG & CSS Generator
 * Zero-dependency CLI (Node 18+)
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

function buildSuperellipsePath(width, height, exponent, steps) {
  const rx = width / 2;
  const ry = height / 2;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    const x = rx + rx * Math.sign(cos) * Math.pow(Math.abs(cos), 2 / exponent);
    const y = ry + ry * Math.sign(sin) * Math.pow(Math.abs(sin), 2 / exponent);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --width <px>       Box width in px (default: 160)
  --height <px>      Box height in px (default: 160)
  --exponent <n>     Superellipse exponent 2.2..8.0 (default: 4.2; iOS ~4.2-4.8)
  --radius <px>      Fallback/CSS border-radius in px (default: 32)
  --steps <n>        Path sample resolution 32..256 (default: 64)
  --selector <css>   CSS class selector (default: .squircle-card)
  --format <type>    css | svg | clip-path | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const width = numFlag(flags, 'width', 160, 16, 4096);
  const height = numFlag(flags, 'height', 160, 16, 4096);
  const exponent = numFlag(flags, 'exponent', 4.2, 2.2, 8.0);
  const radius = numFlag(flags, 'radius', 32, 2, Math.min(width, height) / 2);
  const steps = Math.round(numFlag(flags, 'steps', 64, 32, 256));
  const selector = strFlag(flags, 'selector', '.squircle-card');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'svg', 'clip-path', 'json']);

  const pathD = buildSuperellipsePath(width, height, exponent, steps);
  const shapeValue = Math.abs(exponent - 4) < 0.25
    ? 'squircle'
    : `superellipse(${(exponent / 2).toFixed(2)})`;
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path fill="#000" d="${pathD}"/></svg>`;
  const dataUri = `data:image/svg+xml,${encodeURIComponent(svgMarkup)}`;

  const css = `${selector} {
  border-radius: ${radius}px;
  corner-shape: ${shapeValue};
}

@supports not (corner-shape: squircle) {
  ${selector} {
    mask-image: url("${dataUri}");
    -webkit-mask-image: url("${dataUri}");
    mask-size: 100% 100%;
    -webkit-mask-size: 100% 100%;
    mask-repeat: no-repeat;
    -webkit-mask-repeat: no-repeat;
  }
}`;

  const clipPathCss = `${selector} {
  clip-path: path("${pathD}");
}`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'squircle',
      params: { width, height, exponent, radius, steps, selector },
      cornerShape: shapeValue,
      pathD,
      svg: svgMarkup,
      dataUri,
      css,
      clipPathCss,
    }, null, 2));
    return;
  }
  if (format === 'svg') return console.log(svgMarkup);
  if (format === 'clip-path') return console.log(clipPathCss);
  console.log(css);
}

main();
