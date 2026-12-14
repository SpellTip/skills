#!/usr/bin/env node
/**
 * SpellTip · Glassmorphism (#007) Frosted Surface & Fallback CSS Generator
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
  --theme <mode>       dark | light (default: dark)
  --blur <px>          Backdrop blur radius 4..36 (default: 18)
  --saturation <pct>   Backdrop saturate % 100..220 (default: 165)
  --fill-alpha <0..1>  Peak translucent fill alpha (default: 0.14 dark, 0.58 light)
  --rim-alpha <0..1>   Rim border alpha (default: 0.32 dark, 0.65 light)
  --radius <px>        Border radius in px (default: 16)
  --selector <css>     CSS selector (default: .glass-surface)
  --json               Output structured JSON
`);
    return;
  }

  const theme = strFlag(flags, 'theme', 'dark', ['dark', 'light']);
  const blur = numFlag(flags, 'blur', 18, 4, 36);
  const sat = numFlag(flags, 'saturation', 165, 100, 220);
  const fillAlpha = numFlag(flags, 'fill-alpha', theme === 'dark' ? 0.14 : 0.58, 0.04, 0.85);
  const rimAlpha = numFlag(flags, 'rim-alpha', theme === 'dark' ? 0.32 : 0.65, 0.08, 0.9);
  const radius = numFlag(flags, 'radius', 16, 0, 9999);
  const selector = strFlag(flags, 'selector', '.glass-surface');

  const lowAlpha = Math.max(0.02, fillAlpha * 0.38).toFixed(2);
  const topSpec = Math.min(0.92, rimAlpha + 0.14).toFixed(2);
  const fallbackBg = theme === 'dark' ? 'rgba(20, 20, 22, 0.90)' : 'rgba(250, 250, 252, 0.92)';

  const css = `${selector} {
  border-radius: ${radius}px;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, ${fillAlpha.toFixed(2)}),
    rgba(255, 255, 255, ${lowAlpha})
  );
  backdrop-filter: blur(${blur}px) saturate(${sat}%);
  -webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%);
  border: 1px solid rgba(255, 255, 255, ${rimAlpha.toFixed(2)});
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, ${topSpec}),
    0 20px 40px rgba(0, 0, 0, ${theme === 'dark' ? '0.32' : '0.12'});
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  ${selector} {
    background: ${fallbackBg};
  }
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'glassmorphism', theme, blur, sat, fillAlpha, rimAlpha, radius, css }, null, 2));
    return;
  }
  console.log(css);
}

main();
