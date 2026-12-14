#!/usr/bin/env node
/**
 * SpellTip · Progressive Blur (#207) Multi-Layer Exponential Feathered Blur Generator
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

const DIR_MAP = {
  top: { maskDir: 'to top', scrimDir: 'to bottom', edgeCss: 'top: 0; left: 0; right: 0;', sizeProp: 'height' },
  bottom: { maskDir: 'to bottom', scrimDir: 'to top', edgeCss: 'bottom: 0; left: 0; right: 0;', sizeProp: 'height' },
  left: { maskDir: 'to left', scrimDir: 'to right', edgeCss: 'top: 0; bottom: 0; left: 0;', sizeProp: 'width' },
  right: { maskDir: 'to right', scrimDir: 'to left', edgeCss: 'top: 0; bottom: 0; right: 0;', sizeProp: 'width' },
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --direction <edge>  top | bottom | left | right (default: top)
  --height <px>       Feather band thickness in px (default: 84)
  --max-blur <px>     Peak blur radius in px (default: 20)
  --layers <n>        Staggered blur layers 4..8 (default: 6)
  --scrim-alpha <0-1> Top edge scrim opacity (default: 0.62)
  --scrim-rgb <r,g,b> Scrim base RGB (default: 16,16,15)
  --format <type>     css-html | react | json (default: css-html)
  --json              Alias for --format json
`);
    return;
  }

  const direction = strFlag(flags, 'direction', 'top', Object.keys(DIR_MAP));
  const thickness = numFlag(flags, 'height', 84, 24, 320);
  const maxBlur = numFlag(flags, 'max-blur', 20, 4, 48);
  const layers = Math.round(numFlag(flags, 'layers', 6, 4, 8));
  const scrimAlpha = numFlag(flags, 'scrim-alpha', 0.62, 0, 0.95);
  const scrimRgb = strFlag(flags, 'scrim-rgb', '16,16,15');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css-html', ['css-html', 'react', 'json']);

  const cfg = DIR_MAP[direction];
  const layerSpecs = Array.from({ length: layers }, (_, i) => {
    const frac = (i + 1) / layers;
    const blur = Math.max(0.5, Number((maxBlur * Math.pow(frac, 1.85)).toFixed(1)));
    const stopStart = Math.round(((layers - 1 - i) / layers) * 100);
    const stopEnd = Math.min(100, Math.round(stopStart + 100 / layers + 14));
    return { index: i + 1, blurPx: blur, stopStart, stopEnd };
  });

  const layerCss = layerSpecs
    .map(
      (l) => `.progressive-blur-layer:nth-child(${l.index}) {
  backdrop-filter: blur(${l.blurPx}px);
  -webkit-backdrop-filter: blur(${l.blurPx}px);
  mask-image: linear-gradient(${cfg.maskDir}, transparent ${l.stopStart}%, #000 ${l.stopEnd}%);
  -webkit-mask-image: linear-gradient(${cfg.maskDir}, transparent ${l.stopStart}%, #000 ${l.stopEnd}%);
}`,
    )
    .join('\n');

  const css = `.progressive-blur {
  position: sticky;
  ${cfg.edgeCss}
  ${cfg.sizeProp}: ${thickness}px;
  pointer-events: none;
  isolation: isolate;
}
.progressive-blur::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(${cfg.scrimDir}, rgba(${scrimRgb}, ${scrimAlpha.toFixed(2)}), transparent);
}
.progressive-blur-layer {
  position: absolute;
  inset: 0;
}
${layerCss}`;

  const html = `<div class="progressive-blur" aria-hidden="true">
${layerSpecs.map(() => '  <div class="progressive-blur-layer"></div>').join('\n')}
</div>`;

  const react = `const LAYERS = ${JSON.stringify(layerSpecs)} as const;

export function ProgressiveBlur() {
  return (
    <div
      aria-hidden="true"
      style={{ position: 'sticky', ${direction}: 0, ${cfg.sizeProp}: ${thickness}, pointerEvents: 'none', isolation: 'isolate' }}
    >
      {LAYERS.map((l) => (
        <div
          key={l.index}
          style={{
            position: 'absolute',
            inset: 0,
            backdropFilter: \`blur(\${l.blurPx}px)\`,
            WebkitBackdropFilter: \`blur(\${l.blurPx}px)\`,
            maskImage: \`linear-gradient(${cfg.maskDir}, transparent \${l.stopStart}%, #000 \${l.stopEnd}%)\`,
            WebkitMaskImage: \`linear-gradient(${cfg.maskDir}, transparent \${l.stopStart}%, #000 \${l.stopEnd}%)\`,
          }}
        />
      ))}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(${cfg.scrimDir}, rgba(${scrimRgb}, ${scrimAlpha.toFixed(2)}), transparent)' }} />
    </div>
  );
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'progressive-blur', direction, thickness, maxBlur, layers: layerSpecs, css, html, react }, null, 2));
    return;
  }
  if (format === 'react') return console.log(react);
  console.log(`/* CSS */\n${css}\n\n<!-- HTML -->\n${html}`);
}

main();
