#!/usr/bin/env node
/**
 * SpellTip · SaaS 3D Camera Pan (#902) Remotion Focus-Compensation & Camera Rig Solver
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

function printHelp() {
  console.log(`SpellTip · SaaS 3D Camera Pan (#902)

Usage:
  node scripts/generate.mjs [options]

Options:
  --width <px>       Composition width (default: 1920)
  --height <px>      Composition height (default: 1080)
  --focus <x,y>      Target control coordinate in canvas px (default: 1340,680)
  --zoom <number>    Peak spotlight scale (default: 1.45)
  --fps <number>     Composition FPS (default: 30)
  --json             Output structured JSON
  --help             Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const width = numFlag(flags, 'width', 1920, 320, 3840);
  const height = numFlag(flags, 'height', 1080, 240, 2160);
  const zoom = numFlag(flags, 'zoom', 1.45, 1.05, 2.5);
  const fps = numFlag(flags, 'fps', 30, 24, 60);
  const focusRaw = strFlag(flags, 'focus', `${Math.round(width * 0.7)},${Math.round(height * 0.63)}`);
  const [fxStr = '', fyStr = ''] = focusRaw.split(',');
  const parsedFx = fxStr.trim() === '' ? Number.NaN : Number(fxStr);
  const parsedFy = fyStr.trim() === '' ? Number.NaN : Number(fyStr);
  const focusX = Math.min(width, Math.max(0, Number.isFinite(parsedFx) ? parsedFx : width * 0.7));
  const focusY = Math.min(height, Math.max(0, Number.isFinite(parsedFy) ? parsedFy : height * 0.63));

  const cx = width / 2;
  const cy = height / 2;
  const rawTx = (cx - focusX) * zoom;
  const rawTy = (cy - focusY) * zoom;
  const maxTx = ((zoom - 1) * width) / 2;
  const maxTy = ((zoom - 1) * height) / 2;
  const clampedTx = Number(Math.max(-maxTx, Math.min(maxTx, rawTx)).toFixed(2));
  const clampedTy = Number(Math.max(-maxTy, Math.min(maxTy, rawTy)).toFixed(2));

  const projectedFocusX = Number((cx + (focusX - cx) * zoom + clampedTx).toFixed(1));
  const projectedFocusY = Number((cy + (focusY - cy) * zoom + clampedTy).toFixed(1));
  const withinSafeBox =
    projectedFocusX >= width * 0.15 &&
    projectedFocusX <= width * 0.85 &&
    projectedFocusY >= height * 0.15 &&
    projectedFocusY <= height * 0.85;

  const keyframes = [
    { name: 'entry', frame: 0, scale: 0.92, rotateX: 20, rotateY: -16, tx: 0, ty: 36, dimOpacity: 1 },
    { name: 'settle', frame: Math.round(fps * 1.4), scale: 1.0, rotateX: 11, rotateY: -10, tx: 0, ty: 0, dimOpacity: 1 },
    { name: 'click', frame: Math.round(fps * 2.45), scale: 1.18, rotateX: 8, rotateY: -6, tx: Number((clampedTx * 0.45).toFixed(1)), ty: Number((clampedTy * 0.45).toFixed(1)), dimOpacity: 0.65 },
    { name: 'spotlightHold', frame: Math.round(fps * 2.95), scale: zoom, rotateX: 6, rotateY: -4, tx: clampedTx, ty: clampedTy, dimOpacity: 0.35 },
    { name: 'pullBack', frame: Math.round(fps * 4.8), scale: 1.0, rotateX: 11, rotateY: -10, tx: 0, ty: 0, dimOpacity: 1 },
  ];

  const payload = {
    spell: 'saas-3d-camera-pan',
    canvas: { width, height, fps, perspectivePx: 1200 },
    focus: { x: focusX, y: focusY, zoom },
    compensation: { tx: clampedTx, ty: clampedTy, projectedFocusX, projectedFocusY, withinSafeBox },
    cursorBezier: {
      p0: [Math.round(width * 0.16), Math.round(height * 0.22)],
      p1: [Math.round(width * 0.44), Math.round(height * 0.14)],
      p2: [Math.round(width * 0.62), Math.round(height * 0.74)],
      p3: [focusX, focusY],
    },
    keyframes,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`SaaS 3D Camera Pan Solver · ${width}x${height} -> focus(${focusX},${focusY}) @ ${zoom}x`);
  console.log(`Compensated Translate: tx=${clampedTx}px, ty=${clampedTy}px | Safe-Box: ${withinSafeBox ? 'PASS' : 'CLAMPED'}`);
  for (const kf of keyframes) {
    console.log(`  F${String(kf.frame).padStart(3, '0')} [${kf.name}] scale=${kf.scale} rx=${kf.rotateX}deg ry=${kf.rotateY}deg tx=${kf.tx} ty=${kf.ty} dim=${kf.dimOpacity}`);
  }
}

main();
