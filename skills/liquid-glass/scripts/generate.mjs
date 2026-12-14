#!/usr/bin/env node
/**
 * SpellTip · Liquid Glass (#805) Refractive SVG Filter + Specular Fresnel CSS Generator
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
  --blur <px>        Optical clarity blur 4..20 (default: 12)
  --refract <scale>  SVG feDisplacementMap scale 4..28 (default: 16)
  --saturation <pct> Backdrop saturate % 120..240 (default: 185)
  --specular <0..1>  Fresnel top specular alpha 0.25..0.85 (default: 0.65)
  --shape <kind>     pill | card (default: pill)
  --radius <px>      Card radius when --shape card (default: 24)
  --id <name>        SVG filter id (default: spelltip-liquid-refract)
  --format <type>    css-svg | react | json (default: css-svg)
  --json             Alias for --format json
`);
    return;
  }

  const blur = numFlag(flags, 'blur', 12, 4, 20);
  const refract = numFlag(flags, 'refract', 16, 4, 28);
  const sat = numFlag(flags, 'saturation', 185, 120, 240);
  const spec = numFlag(flags, 'specular', 0.65, 0.25, 0.85);
  const shape = strFlag(flags, 'shape', 'pill', ['pill', 'card']);
  const radius = shape === 'pill' ? 9999 : numFlag(flags, 'radius', 24, 8, 64);
  const id = strFlag(flags, 'id', 'spelltip-liquid-refract');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css-svg', ['css-svg', 'react', 'json']);

  const innerLow = (spec * 0.28).toFixed(2);
  const borderAlpha = (spec * 0.68).toFixed(2);

  const css = `.liquid-glass {
  position: relative;
  border-radius: ${radius}px;
  background: linear-gradient(
    132deg,
    rgba(255, 255, 255, 0.16) 0%,
    rgba(255, 255, 255, 0.04) 52%,
    rgba(255, 255, 255, 0.12) 100%
  );
  backdrop-filter: url(#${id}) blur(${blur}px) saturate(${sat}%) contrast(1.06);
  -webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%) contrast(1.06);
  border: 1px solid rgba(255, 255, 255, ${borderAlpha});
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, ${spec.toFixed(2)}),
    inset 0 -1px 2px rgba(255, 255, 255, ${innerLow}),
    inset 1.5px 0 1.5px rgba(186, 230, 253, 0.22),
    inset -1.5px 0 1.5px rgba(253, 224, 171, 0.20),
    0 18px 42px rgba(0, 0, 0, 0.36);
}`;

  const svg = `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
  <defs>
    <filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="1" seed="3" result="noise" />
      <feGaussianBlur in="noise" stdDeviation="2.4" result="smooth" />
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="${refract}" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>`;

  const react = `export function LiquidGlassFilterDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <defs>
        <filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="1" seed="3" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2.4" result="smooth" />
          <feDisplacementMap in="SourceGraphic" in2="smooth" scale={${refract}} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'liquid-glass', blur, refract, sat, spec, radius, id, css, svg, react }, null, 2));
    return;
  }
  if (format === 'react') {
    console.log(`/* CSS */\n${css}\n\n/* React */\n${react}`);
    return;
  }
  console.log(`/* CSS */\n${css}\n\n<!-- Place once in DOM -->\n${svg}`);
}

main();
