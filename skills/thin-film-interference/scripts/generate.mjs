#!/usr/bin/env node
/**
 * SpellTip · Thin-Film Interference (#204) Optical Spectrum & Foil CSS/GLSL Generator
 * Computes physical constructive/destructive interference: Δ = 2 * n * d * cos(θ_t) + λ/2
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

function thinFilmRGB(thicknessNm, ior, incidentDeg) {
  const sinI = Math.sin((incidentDeg * Math.PI) / 180);
  const sinT = Math.min(0.999, sinI / ior);
  const cosT = Math.sqrt(1 - sinT * sinT);
  const opd = 2 * ior * thicknessNm * cosT; // nm

  // Sample R (650nm), G (532nm), B (460nm) constructive interference intensity
  const lambdas = [650, 532, 460];
  return lambdas.map((lambda) => {
    const phase = (2 * Math.PI * opd) / lambda + Math.PI; // +π half-wave phase shift
    const intensity = 0.5 * (1 + Math.cos(phase));
    // Gentle desaturation floor for metallic/pearlescent polish
    return Math.round((0.18 + 0.82 * intensity) * 255);
  });
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --thickness-nm <nm>  Film thickness in nm (default: 420; soap/foil 260..750)
  --ior <n>            Refractive index of film (default: 1.38)
  --opacity <0..1>     Foil overlay opacity (default: 0.34)
  --stops <n>          Number of angle stops 0°..75° (default: 6)
  --format <type>      css | glsl | json (default: css)
  --json               Alias for --format json
`);
    return;
  }

  const thickness = numFlag(flags, 'thickness-nm', 420, 120, 1200);
  const ior = numFlag(flags, 'ior', 1.38, 1.1, 2.6);
  const opacity = numFlag(flags, 'opacity', 0.34, 0.05, 0.9);
  const stopCount = Math.round(numFlag(flags, 'stops', 6, 3, 12));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'glsl', 'json']);

  const stops = [];
  for (let i = 0; i < stopCount; i++) {
    const frac = i / (stopCount - 1);
    const deg = Number((frac * 75).toFixed(1));
    const [r, g, b] = thinFilmRGB(thickness, ior, deg);
    const pct = Math.round(frac * 100);
    stops.push({ angleDeg: deg, pct, rgb: [r, g, b], cssColor: `rgb(${r} ${g} ${b})` });
  }

  const gradientStops = stops.map((s) => `${s.cssColor} ${s.pct}%`).join(',\n    ');
  const css = `.iridescent-foil {
  position: relative;
  overflow: hidden;
  --foil-shift: 0%;
}

.iridescent-foil::after {
  content: "";
  position: absolute;
  inset: -40%;
  pointer-events: none;
  opacity: ${opacity.toFixed(2)};
  mix-blend-mode: color-dodge;
  background: linear-gradient(
    125deg,
    ${gradientStops}
  );
  background-size: 200% 200%;
  background-position: calc(50% + var(--foil-shift)) 50%;
  transition: background-position 120ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .iridescent-foil::after { transition: none; background-position: 50% 50%; }
}`;

  const glsl = `// Physical Thin-Film Interference (GLSL)
vec3 thinFilmIridescence(float cosTheta, float thicknessNm, float ior) {
  float sinT2 = max(0.0, 1.0 - cosTheta * cosTheta) / (ior * ior);
  float cosT = sqrt(max(0.0, 1.0 - sinT2));
  float opd = 2.0 * ior * thicknessNm * cosT;
  vec3 lambdas = vec3(650.0, 532.0, 460.0);
  vec3 phase = (6.2831853 * opd) / lambdas + 3.1415926;
  return 0.18 + 0.82 * (0.5 + 0.5 * cos(phase));
}
// Example call: thinFilmIridescence(dot(N, V), ${thickness.toFixed(1)}, ${ior.toFixed(2)})`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'thin-film-interference', thicknessNm: thickness, ior, stops, css, glsl }, null, 2));
    return;
  }
  console.log(format === 'glsl' ? glsl : css);
}

main();
