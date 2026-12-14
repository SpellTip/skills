#!/usr/bin/env node
/**
 * SpellTip · Magnetic Button (#339) Dual-Layer Pull & Spring Return Generator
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
  --strength <0..1>        Pointer pull multiplier (default: 0.32)
  --max-offset <px>        Max button translation leash in px (default: 12)
  --inner-parallax <0..1>  Extra inner label translation ratio (default: 0.45)
  --format <type>          react | ts | json (default: react)
  --json                   Alias for --format json
`);
    return;
  }

  const strength = numFlag(flags, 'strength', 0.32, 0.05, 0.8);
  const maxOffset = numFlag(flags, 'max-offset', 12, 2, 32);
  const innerParallax = numFlag(flags, 'inner-parallax', 0.45, 0, 1);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'react', ['react', 'ts', 'json']);

  const ts = `export function bindMagneticButton(
  hitZoneEl: HTMLElement,
  bodyEl: HTMLElement,
  labelEl?: HTMLElement | null,
  opts = { strength: ${strength}, maxOffset: ${maxOffset}, innerParallax: ${innerParallax} },
) {
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!mqFine.matches || mqReduce.matches) return () => {};

  const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));

  const onMove = (e: PointerEvent) => {
    const r = hitZoneEl.getBoundingClientRect(); // Always measure stationary wrapper!
    const dx = clamp((e.clientX - (r.left + r.width / 2)) * opts.strength, opts.maxOffset);
    const dy = clamp((e.clientY - (r.top + r.height / 2)) * opts.strength, opts.maxOffset);
    bodyEl.style.transition = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)';
    bodyEl.style.transform = 'translate3d(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px, 0)';
    if (labelEl) {
      labelEl.style.transition = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)';
      labelEl.style.transform = 'translate3d(' + (dx * opts.innerParallax).toFixed(2) + 'px, ' + (dy * opts.innerParallax).toFixed(2) + 'px, 0)';
    }
  };

  const onLeave = () => {
    const springReturn = 'transform 480ms cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    bodyEl.style.transition = springReturn;
    bodyEl.style.transform = 'translate3d(0, 0, 0)';
    if (labelEl) {
      labelEl.style.transition = springReturn;
      labelEl.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  hitZoneEl.addEventListener('pointermove', onMove, { passive: true });
  hitZoneEl.addEventListener('pointerleave', onLeave);
  return () => {
    hitZoneEl.removeEventListener('pointermove', onMove);
    hitZoneEl.removeEventListener('pointerleave', onLeave);
  };
}`;

  const react = `import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export function MagneticButton({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const btn = btnRef.current;
    const label = labelRef.current;
    if (!wrap || !btn) return;
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    const clamp = (v: number) => Math.max(-${maxOffset}, Math.min(${maxOffset}, v));
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const dx = clamp((e.clientX - (r.left + r.width / 2)) * ${strength});
      const dy = clamp((e.clientY - (r.top + r.height / 2)) * ${strength});
      btn.style.transition = 'transform 90ms ease-out';
      btn.style.transform = 'translate3d(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px, 0)';
      if (label) {
        label.style.transition = 'transform 90ms ease-out';
        label.style.transform = 'translate3d(' + (dx * ${innerParallax}).toFixed(2) + 'px, ' + (dy * ${innerParallax}).toFixed(2) + 'px, 0)';
      }
    };
    const onLeave = () => {
      const settle = 'transform 460ms cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      btn.style.transition = settle;
      btn.style.transform = 'translate3d(0, 0, 0)';
      if (label) { label.style.transition = settle; label.style.transform = 'translate3d(0, 0, 0)'; }
    };
    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);
    return () => { wrap.removeEventListener('pointermove', onMove); wrap.removeEventListener('pointerleave', onLeave); };
  }, []);

  return (
    <span ref={wrapRef} className="inline-block p-2 -m-2">
      <button ref={btnRef} className={className} {...props}>
        <span ref={labelRef} className="inline-flex items-center gap-2">{children}</span>
      </button>
    </span>
  );
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'magnetic-button', strength, maxOffset, innerParallax, ts, react }, null, 2));
    return;
  }
  console.log(format === 'ts' ? ts : react);
}

main();
