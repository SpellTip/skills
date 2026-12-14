#!/usr/bin/env node
/**
 * SpellTip · Toast Stacking (#342) Depth-Scaled Stack Transform & CSS Generator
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
  --max-visible <n>   Visible stacked toasts at rest (default: 3)
  --scale-step <f>    Scale decrement per depth layer (default: 0.05)
  --offset-y <px>     Peek offset per layer in px (default: 14)
  --gap <px>          Expanded vertical gap between cards in px (default: 10)
  --card-height <px>  Nominal toast height for CSS fallback expansion (default: 64)
  --position <pos>    bottom-right | top-right | bottom-center (default: bottom-right)
  --json              Output structured JSON
`);
    return;
  }

  const maxVisible = Math.round(numFlag(flags, 'max-visible', 3, 2, 6));
  const scaleStep = numFlag(flags, 'scale-step', 0.05, 0.02, 0.12);
  const offsetY = numFlag(flags, 'offset-y', 14, 6, 32);
  const gap = numFlag(flags, 'gap', 10, 4, 24);
  const cardHeight = numFlag(flags, 'card-height', 64, 40, 140);
  const position = strFlag(flags, 'position', 'bottom-right', ['bottom-right', 'top-right', 'bottom-center']);

  const dir = position.startsWith('top') ? 1 : -1;
  const posCss = position === 'top-right'
    ? 'top: 20px; right: 20px;'
    : position === 'bottom-center'
      ? 'bottom: 20px; left: 50%; transform: translateX(-50%);'
      : 'bottom: 20px; right: 20px;';

  const layers = Array.from({ length: maxVisible + 1 }, (_, i) => {
    const visible = i < maxVisible;
    const scale = Number((1 - i * scaleStep).toFixed(3));
    const collapsedY = dir * i * offsetY;
    const expandedY = dir * i * (cardHeight + gap);
    const opacity = visible ? Number((1 - i * 0.14).toFixed(2)) : 0;
    return { index: i, visible, scale, collapsedY, expandedY, opacity, zIndex: 100 - i };
  });

  const layerRules = layers
    .map(
      (l) => `.toast-item[data-index="${l.index}"] {
  z-index: ${l.zIndex};
  opacity: ${l.opacity};
  pointer-events: ${l.visible ? 'auto' : 'none'};
  transform: translate3d(0, ${l.collapsedY}px, 0) scale(${l.scale});
}
.toast-deck:is(:hover, :focus-within) .toast-item[data-index="${l.index}"] {
  opacity: ${l.visible ? 1 : 0};
  transform: translate3d(0, ${l.expandedY}px, 0) scale(1);
}`,
    )
    .join('\n');

  const css = `.toast-deck {
  position: fixed;
  ${posCss}
  width: 360px;
  z-index: 9999;
}

.toast-item {
  position: absolute;
  ${position.startsWith('top') ? 'top: 0;' : 'bottom: 0;'}
  left: 0;
  right: 0;
  transform-origin: ${position.startsWith('top') ? 'top center' : 'bottom center'};
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease;
}

/* Invisible hover bridge so moving across expanded gaps never collapses stack */
.toast-item::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  height: ${gap + 6}px;
  ${position.startsWith('top') ? `bottom: -${gap + 4}px;` : `top: -${gap + 4}px;`}
}

${layerRules}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'toast-stacking', maxVisible, scaleStep, offsetY, gap, position, layers, css }, null, 2));
    return;
  }
  console.log(css);
}

main();
