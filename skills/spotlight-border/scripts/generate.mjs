#!/usr/bin/env node
/**
 * SpellTip · Spotlight Border (#237) Cursor-Tracked Border Glow Generator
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
  --spot-size <px>     Radial spotlight diameter in px (default: 280)
  --border-width <px>  Border thickness in px (default: 1)
  --radius <px>        Card border-radius in px (default: 14)
  --accent <css>       Spotlight peak color (default: rgba(212, 163, 89, 0.75))
  --bg <css>           Card surface background (default: #141413)
  --format <type>      css-js | react | json (default: css-js)
  --json               Alias for --format json
`);
    return;
  }

  const spotSize = numFlag(flags, 'spot-size', 280, 64, 960);
  const borderWidth = numFlag(flags, 'border-width', 1, 1, 4);
  const radius = numFlag(flags, 'radius', 14, 0, 64);
  const accent = strFlag(flags, 'accent', 'rgba(212, 163, 89, 0.75)');
  const bg = strFlag(flags, 'bg', '#141413');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css-js', ['css-js', 'react', 'json']);

  const css = `.spotlight-card {
  position: relative;
  border-radius: ${radius}px;
  background: ${bg};
  border: ${borderWidth}px solid rgba(255, 255, 255, 0.08);
}

@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .spotlight-card::before {
    content: "";
    position: absolute;
    inset: -${borderWidth}px;
    border-radius: inherit;
    padding: ${borderWidth}px;
    pointer-events: none;
    opacity: var(--spot-opacity, 0);
    transition: opacity 180ms ease;
    background: radial-gradient(
      ${spotSize}px circle at var(--spot-x, -999px) var(--spot-y, -999px),
      ${accent},
      transparent 65%
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask-composite: exclude;
  }
}`;

  const js = `export function bindSpotlightGrid(gridEl) {
  let rafId = 0;
  let clientX = 0;
  let clientY = 0;
  const cards = () => Array.from(gridEl.querySelectorAll('.spotlight-card'));

  const update = () => {
    rafId = 0;
    for (const card of cards()) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', (clientX - rect.left).toFixed(1) + 'px');
      card.style.setProperty('--spot-y', (clientY - rect.top).toFixed(1) + 'px');
      card.style.setProperty('--spot-opacity', '1');
    }
  };

  const onMove = (e) => {
    clientX = e.clientX;
    clientY = e.clientY;
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  const onLeave = () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    for (const card of cards()) card.style.setProperty('--spot-opacity', '0');
  };

  gridEl.addEventListener('pointermove', onMove, { passive: true });
  gridEl.addEventListener('pointerleave', onLeave);
  return () => {
    gridEl.removeEventListener('pointermove', onMove);
    gridEl.removeEventListener('pointerleave', onLeave);
    if (rafId) cancelAnimationFrame(rafId);
  };
}`;

  const react = `import { useEffect, useRef, type ReactNode } from 'react';

export function SpotlightGrid({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    let cx = 0;
    let cy = 0;
    const paint = () => {
      raf = 0;
      el.querySelectorAll<HTMLElement>('.spotlight-card').forEach((card) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', (cx - r.left).toFixed(1) + 'px');
        card.style.setProperty('--spot-y', (cy - r.top).toFixed(1) + 'px');
        card.style.setProperty('--spot-opacity', '1');
      });
    };
    const onMove = (e: PointerEvent) => { cx = e.clientX; cy = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    const onLeave = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      el.querySelectorAll<HTMLElement>('.spotlight-card').forEach((c) => c.style.setProperty('--spot-opacity', '0'));
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'spotlight-border', params: { spotSize, borderWidth, radius, accent, bg }, css, js, react }, null, 2));
    return;
  }
  if (format === 'react') {
    console.log(`/* CSS */\n${css}\n\n/* React */\n${react}`);
    return;
  }
  console.log(`/* CSS */\n${css}\n\n/* JS */\n${js}`);
}

main();
