#!/usr/bin/env node
/**
 * SpellTip · Neo-Brutalism (#801) Token Generator & WCAG Contrast Verifier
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

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [17, 17, 17];
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function relLuminance([r, g, b]) {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relLuminance(hexToRgb(hexA));
  const l2 = relLuminance(hexToRgb(hexB));
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --bg <hex>            Canvas background hex (default: #FFFDF5)
  --ink <hex>           Primary ink & outline hex (default: #111111)
  --accent <hex>        Punch accent fill hex (default: #FFDE00)
  --border-px <px>      Outline thickness in px (default: 3)
  --shadow-offset <px>  Hard 0px-blur shadow offset in px (default: 5)
  --radius <px>         Optional tight corner radius 0..8 (default: 0)
  --format <type>       css | tailwind | json (default: css)
  --json                Alias for --format json
`);
    return;
  }

  const bg = strFlag(flags, 'bg', '#FFFDF5');
  const ink = strFlag(flags, 'ink', '#111111');
  const accent = strFlag(flags, 'accent', '#FFDE00');
  const borderPx = Math.round(numFlag(flags, 'border-px', 3, 2, 6));
  const offset = Math.round(numFlag(flags, 'shadow-offset', 5, 2, 12));
  const radius = Math.round(numFlag(flags, 'radius', 0, 0, 12));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  const contrast = {
    inkOnBg: contrastRatio(ink, bg),
    inkOnAccent: contrastRatio(ink, accent),
    wcagAaPass: contrastRatio(ink, bg) >= 4.5 && contrastRatio(ink, accent) >= 4.5,
  };

  const css = `/* Contrast: ink/bg=${contrast.inkOnBg}:1, ink/accent=${contrast.inkOnAccent}:1 (${contrast.wcagAaPass ? 'WCAG AA PASS' : 'CHECK CONTRAST'}) */
:root {
  --nb-bg: ${bg};
  --nb-ink: ${ink};
  --nb-accent: ${accent};
  --nb-border: ${borderPx}px solid var(--nb-ink);
  --nb-shadow: ${offset}px ${offset}px 0 0 var(--nb-ink);
  --nb-radius: ${radius}px;
}

.nb-card {
  background: var(--nb-bg);
  color: var(--nb-ink);
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  box-shadow: var(--nb-shadow);
}

.nb-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--nb-accent);
  color: var(--nb-ink);
  font-weight: 800;
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  box-shadow: var(--nb-shadow);
  transition: transform 90ms ease, box-shadow 90ms ease;
}

.nb-btn:hover {
  transform: translate(-1px, -1px);
  box-shadow: ${offset + 1}px ${offset + 1}px 0 0 var(--nb-ink);
}

.nb-btn:active {
  transform: translate(${offset}px, ${offset}px);
  box-shadow: 0 0 0 0 var(--nb-ink);
}`;

  const tailwind = `/* Tailwind v4 utility classes */
class="bg-[${accent}] text-[${ink}] font-extrabold border-[${borderPx}px] border-[${ink}] shadow-[${offset}px_${offset}px_0_0_${ink}] active:translate-x-[${offset}px] active:translate-y-[${offset}px] active:shadow-none transition-all"`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'neo-brutalism', tokens: { bg, ink, accent, borderPx, offset, radius }, contrast, css, tailwind }, null, 2));
    return;
  }
  console.log(format === 'tailwind' ? tailwind : css);
}

main();
