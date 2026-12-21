#!/usr/bin/env node
/**
 * SpellTip · Match Cut (#906)
 * Center-Locked Graphic Match Cut Schedule Solver, 3-Color Polarity Guard & 4-Layer BGM WAV Synthesizer
 */
import fs from 'node:fs';
import path from 'node:path';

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

const ARCHETYPES = [
  { id: 'pill-navbar', tone: 'light', note: 'White UI pill nav bar with emblem centered beside active tab' },
  { id: 'minimal-verb', tone: 'dark', note: 'Pure charcoal backdrop with emblem and single bold action verb' },
  { id: 'bayer-dither-vortex', tone: 'dark', note: 'Live 4x4 ordered Bayer tech-dither swirling cosmic nebula behind emblem' },
  { id: 'reticle-grid', tone: 'dark', note: 'Rotating architectural coordinate grid with polar rings and lock brackets' },
  { id: 'squircle-tunnel', tone: 'light', note: 'Infinitely zooming concentric squircle tunnel rushing outward from anchor' },
  { id: 'bayer-dither-clouds', tone: 'dark', note: 'Drifting Bayer-dithered duotone ink clouds gliding past center emblem' },
  { id: 'crt-terminal', tone: 'dark', note: 'Scrolling tilted retro phosphor CRT screen with scanlines' },
  { id: 'brand-triptych', tone: 'brand', note: '3-column Light / Brand / Dark color discipline plate' },
  { id: 'silkscreen-halftone', tone: 'light', note: '45-degree variable-radius AM silkscreen ink screen with riso misregistration' },
  { id: 'domain-stamp', tone: 'brand', note: 'Clean full-bleed brand color field with emblem + domain' },
  { id: 'api-terminal-card', tone: 'dark', note: 'Endpoint card framed by 45-degree silkscreen halftone corner wedges' },
  { id: 'phone-social-card', tone: 'brand', note: 'Spring-rising dark-mode iPhone profile with emblem anchored in avatar' },
  { id: 'bayer-dither-horizon', tone: 'dark', note: 'Shimmering 4x4 Bayer pixel-dithered gradient ramp (dark -> brand -> light)' },
  { id: 'hub-spoke-graph', tone: 'light', note: 'Integration nodes with animated signal packets pulsing into center emblem' },
  { id: 'orbit-card-ring', tone: 'dark', note: 'Fast-spinning 3D elliptical carousel of miniature UI cards' },
  { id: 'optic-zebra-vortex', tone: 'brand', note: 'Spinning and expanding twisted optical zebra vortex around center' },
  { id: 'rotating-type-ring', tone: 'dark', note: 'Counter-rotating circular kinetic typography and dashed tech dial' },
  { id: 'sine-particle-wave', tone: 'dark', note: 'Live undulating dot-matrix sine waves converging toward emblem' },
  { id: 'risograph-overprint', tone: 'light', note: 'Silkscreen ink overprint badge over moving 45-degree halftone waves' },
  { id: 'opposing-marquee', tone: 'brand', note: 'Opposing horizontal kinetic marquees scrolling left (top) and right (bottom)' },
  { id: 'cipher-token-matrix', tone: 'dark', note: 'Live flashing/scrambling monospace cipher blocks in 3-color system' },
  { id: 'rolling-slot-list', tone: 'brand', note: 'Continuously scrolling vertical capability list gliding past center slot' },
  { id: 'poster-split', tone: 'dark', note: 'Hero poster split headline with 45-degree silkscreen wedges and spinning reticle' },
  { id: 'orbital-globe', tone: 'brand', note: 'Spinning dotted wireframe sphere with revolving orbital satellite' },
];

function relLuminance(hex) {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.2;
  const nums = [0, 2, 4].map((o) => {
    const v = parseInt(clean.slice(o, o + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * nums[0] + 0.7152 * nums[1] + 0.0722 * nums[2];
}

function contrastRatio(a, b) {
  const l1 = relLuminance(a);
  const l2 = relLuminance(b);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHexRgb(hex) {
  const clean = String(hex ?? '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((c) => clampByte(c).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function ensureBrandContrast(rawBrandHex, darkHex, lightHex, minRatio = 4.5) {
  const parsed = parseHexRgb(rawBrandHex);
  const baseHex = parsed ? rgbToHex(...parsed) : '#2563EB';
  const baseLight = contrastRatio(baseHex, lightHex);
  const baseDark = contrastRatio(baseHex, darkHex);
  const bestBase = Math.max(baseLight, baseDark);

  if (bestBase >= minRatio) {
    const emblemOnBrand = baseLight >= baseDark ? lightHex : darkHex;
    return {
      brandHex: baseHex,
      adjusted: false,
      emblemOnBrand,
      emblemContrast: bestBase,
      brandVsLightContrast: baseLight,
      brandVsDarkContrast: baseDark,
    };
  }

  // Darken or lighten toward the higher-contrast direction until >= minRatio is met
  const rgb = parseHexRgb(baseHex) || [37, 99, 235];
  const darken = baseLight >= baseDark;
  let adjustedHex = baseHex;
  for (let step = 1; step <= 20; step += 1) {
    const t = step / 20;
    const candidate = darken
      ? rgbToHex(rgb[0] * (1 - t), rgb[1] * (1 - t), rgb[2] * (1 - t))
      : rgbToHex(rgb[0] + (255 - rgb[0]) * t, rgb[1] + (255 - rgb[1]) * t, rgb[2] + (255 - rgb[2]) * t);
    const cLight = contrastRatio(candidate, lightHex);
    const cDark = contrastRatio(candidate, darkHex);
    adjustedHex = candidate;
    if (Math.max(cLight, cDark) >= minRatio) break;
  }
  const adjLight = contrastRatio(adjustedHex, lightHex);
  const adjDark = contrastRatio(adjustedHex, darkHex);
  const emblemOnBrand = adjLight >= adjDark ? lightHex : darkHex;
  return {
    brandHex: adjustedHex,
    adjusted: true,
    emblemOnBrand,
    emblemContrast: Math.max(adjLight, adjDark),
    brandVsLightContrast: adjLight,
    brandVsDarkContrast: adjDark,
  };
}

function solveDeceleratingDurations(cutCount, budgetFrames, minFrames, curve) {
  const weights = [];
  let sumW = 0;
  for (let i = 0; i < cutCount; i += 1) {
    const w =
      curve === 'quad'
        ? 1 + 9 * ((i / Math.max(1, cutCount - 1)) ** 2)
        : 1.19 ** i;
    weights.push(w);
    sumW += w;
  }

  const extra = Math.max(0, budgetFrames - cutCount * minFrames);
  const durations = weights.map((w) => minFrames + Math.floor((w / sumW) * extra));

  // Distribute rounding remainder to the final cuts to guarantee exact sum and preserve monotonicity
  let rem = budgetFrames - durations.reduce((a, b) => a + b, 0);
  let idx = cutCount - 1;
  while (rem > 0) {
    durations[idx] += 1;
    rem -= 1;
    idx = idx > 0 ? idx - 1 : cutCount - 1;
  }

  return durations;
}

function synthesizeRatchetWav(sequences, totalFrames, fps, audioMode = 'bgm', sampleRate = 44100) {
  const totalSeconds = totalFrames / fps;
  const totalSamples = Math.max(1, Math.ceil(totalSeconds * sampleRate));
  const mix = new Float64Array(totalSamples);
  const dryPlucks = new Float64Array(totalSamples);

  const pentatonic = [293.66, 349.23, 440.0, 523.25, 659.25, 783.99];
  const subNotes = [43.65, 48.99, 55.0, 65.41];
  const lockupSeq = sequences[sequences.length - 1];
  const lockupStartSec = (lockupSeq?.from ?? totalFrames) / fps;

  // Layer 3 (BGM mode): Continuous warm Fmaj7/Dm9 analog synth pad sweeping open with deceleration
  if (audioMode === 'bgm') {
    const padVoices = [
      { hz: 87.31, gain: 0.085 },
      { hz: 130.81, gain: 0.068 },
      { hz: 164.81, gain: 0.056 },
      { hz: 220.0, gain: 0.048 },
    ];
    let lpState = 0;
    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      const prog = Math.min(1, t / Math.max(0.1, lockupStartSec));
      const inLockup = t >= lockupStartSec;
      const tailFade = t > totalSeconds - 0.35 ? Math.max(0, (totalSeconds - t) / 0.35) : 1;
      const attack = Math.min(1, t / 0.18);
      let raw = 0;
      for (let v = 0; v < padVoices.length; v += 1) {
        const hz = padVoices[v].hz * (1 + (v % 2 === 0 ? 0.0022 : -0.0022));
        const ph = (t * hz) % 1;
        // Soft band-limited saw-sine hybrid
        raw += ((2 * ph - 1) * 0.45 + Math.sin(2 * Math.PI * ph) * 0.55) * padVoices[v].gain;
      }
      const cutoff = inLockup ? 2200 : 280 + prog * prog * 1650;
      const alpha = Math.min(0.95, (2 * Math.PI * cutoff) / (2 * Math.PI * cutoff + sampleRate));
      lpState += alpha * (raw - lpState);
      mix[i] += lpState * attack * tailFade * (inLockup ? 1.05 : 0.72 + prog * 0.42);
    }
  }

  // Deterministic pseudo-random for crisp mechanical clicks & hi-hats
  let rng = 133742;
  const nextNoise = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return (rng / 0xffffffff) * 2 - 1;
  };

  for (let s = 0; s < sequences.length; s += 1) {
    const seq = sequences[s];
    const startSample = Math.round((seq.from / fps) * sampleRate);
    const isLockup = seq.archetype === 'brand-lockup';
    const progress = s / Math.max(1, sequences.length - 2);

    if (isLockup) {
      // Cinematic sub-bass drop + shimmering Fmaj9 resolve chord + typewriter micro-clicks
      const subDur = Math.floor(0.68 * sampleRate);
      if (audioMode === 'bgm') {
        for (let n = 0; n < subDur; n += 1) {
          const pos = startSample + n;
          if (pos >= totalSamples) break;
          const t = n / sampleRate;
          const hz = 43.65 + 95 * Math.exp(-t * 42);
          const env = Math.min(1, t / 0.005) * Math.exp(-t * 4.2);
          mix[pos] += Math.sin(2 * Math.PI * hz * t) * env * 0.42;
        }
      }

      const chord = audioMode === 'bgm'
        ? [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5]
        : [523.25, 783.99];
      const chordDur = Math.floor((audioMode === 'bgm' ? 0.78 : 0.32) * sampleRate);
      for (let c = 0; c < chord.length; c += 1) {
        const offset = Math.floor(c * 0.014 * sampleRate);
        const f = chord[c];
        const amp = (audioMode === 'bgm' ? 0.16 : 0.35) / (1 + c * 0.16);
        for (let n = 0; n < chordDur; n += 1) {
          const pos = startSample + offset + n;
          if (pos >= totalSamples) break;
          const t = n / sampleRate;
          const env = Math.min(1, t / 0.01) * Math.exp(-t * (audioMode === 'bgm' ? 5.2 : 10.5));
          const wave = Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 14);
          dryPlucks[pos] += wave * env * amp;
        }
      }

      // 8 crisp typewriter keyclicks during lockup wordmark reveal
      if (audioMode === 'bgm') {
        for (let k = 0; k < 8; k += 1) {
          const kStart = startSample + Math.round(((3 + k * 2) / fps) * sampleRate);
          const kDur = Math.floor(0.018 * sampleRate);
          const kHz = 1450 + k * 75;
          for (let n = 0; n < kDur; n += 1) {
            const pos = kStart + n;
            if (pos >= totalSamples) break;
            const t = n / sampleRate;
            mix[pos] += Math.sin(2 * Math.PI * kHz * t) * Math.exp(-t * 210) * 0.085;
          }
        }
      }
    } else {
      // Layer 1: Pentatonic marimba/kalimba pluck + woody 2.76x overtone + mechanical shutter click
      const scaleIdx =
        progress < 0.45
          ? s % 4
          : Math.min(pentatonic.length - 1, Math.floor(((progress - 0.45) / 0.55) * (pentatonic.length - 1)) + (s % 2));
      const noteHz = audioMode === 'bgm' ? pentatonic[scaleIdx % pentatonic.length] : 440 + Math.min(s, 20) * 14;
      const decayRate = audioMode === 'bgm' ? 46 - progress * 24 : 72;
      const durSamples = Math.floor((audioMode === 'bgm' ? 0.13 : 0.055) * sampleRate);

      for (let n = 0; n < durSamples; n += 1) {
        const pos = startSample + n;
        if (pos >= totalSamples) break;
        const t = n / sampleRate;
        const env = Math.min(1, t / 0.002) * Math.exp(-t * decayRate);
        const pitchGlide = noteHz * (1 + 0.16 * Math.exp(-t * 130));
        const body = Math.sin(2 * Math.PI * pitchGlide * t);
        const knock = 0.34 * Math.sin(2 * Math.PI * noteHz * 2.76 * t) * Math.exp(-t * 115);
        const click = audioMode === 'bgm' ? nextNoise() * Math.exp(-t * 280) * 0.24 : 0;
        dryPlucks[pos] += (body * 0.78 + knock + click) * env * (0.48 + progress * 0.14);
      }

      // Layer 2 (BGM mode): Deep 808 pitch-drop sub-bass kicks on downbeats & deceleration brake
      const isHeavyAccent =
        s === 0 || s === 6 || s === 11 || s === 15 || s === 18 || s >= sequences.length - 5;
      if (audioMode === 'bgm' && isHeavyAccent) {
        const subHz = subNotes[s % subNotes.length];
        const subDur = Math.floor((0.18 + progress * 0.22) * sampleRate);
        const subGain = 0.26 + progress * 0.16;
        for (let n = 0; n < subDur; n += 1) {
          const pos = startSample + n;
          if (pos >= totalSamples) break;
          const t = n / sampleRate;
          const hz = subHz + Math.max(85, subHz * 1.9) * Math.exp(-t * 48);
          const env = Math.min(1, t / 0.004) * Math.exp(-t * (11 - progress * 5));
          mix[pos] += Math.sin(2 * Math.PI * hz * t) * env * subGain;
        }
      }
    }
  }

  // Mix dry plucks + warm 92ms slapback echo bus
  const delaySamples = Math.round(0.092 * sampleRate);
  for (let i = 0; i < totalSamples; i += 1) {
    mix[i] += dryPlucks[i];
    if (audioMode === 'bgm' && i >= delaySamples) {
      mix[i] += dryPlucks[i - delaySamples] * 0.26;
      if (i >= delaySamples * 2) {
        mix[i] += dryPlucks[i - delaySamples * 2] * 0.09;
      }
    }
  }

  const dataBytes = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < totalSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, Math.tanh(mix[i] * 1.15)));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  return buf;
}

function printHelp() {
  console.log(`SpellTip · Match Cut (#906)

Usage:
  node scripts/generate.mjs [options]

Options:
  --duration <sec>         Total video length in seconds (default: 7)
  --fps <number>           Composition FPS (default: 30)
  --cuts <number>          Pre-lockup rapid cuts count (default: 24)
  --min-frames <number>    Fastest opening cut duration in frames (default: 2)
  --lockup-frames <number> Final wordmark hold frames (default: 34)
  --curve <exp|quad>       Deceleration curve model (default: exp)
  --brand <hex>            High-chroma brand accent hex (default: #D4A359)
  --audio-mode <bgm|clicks> Audio synthesis preset for --out-wav (default: bgm)
  --out-wav <path>         Optional output path to synthesize a cut-locked PCM WAV track
  --json                   Output structured JSON
  --help                   Show this help`);
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) return printHelp();

  const duration = numFlag(flags, 'duration', 7, 3, 20);
  const fps = Math.round(numFlag(flags, 'fps', 30, 24, 60));
  const totalFrames = Math.round(duration * fps);
  const minFrames = Math.max(1, Math.round(numFlag(flags, 'min-frames', 2, 1, 10)));
  const requestedLockup = Math.max(
    12,
    Math.round(numFlag(flags, 'lockup-frames', Math.round(fps * 1.13), 12, Math.floor(totalFrames * 0.5))),
  );
  const maxCuts = Math.max(4, Math.floor((totalFrames - requestedLockup) / minFrames));
  const cuts = Math.min(maxCuts, Math.max(4, Math.round(numFlag(flags, 'cuts', 24, 4, 40))));
  const lockupFrames = Math.min(requestedLockup, totalFrames - cuts * minFrames);
  const cutBudget = totalFrames - lockupFrames;
  const curve = strFlag(flags, 'curve', 'exp', ['exp', 'quad']);
  const audioMode = strFlag(flags, 'audio-mode', 'bgm', ['bgm', 'clicks']);
  const requestedBrandHex = strFlag(flags, 'brand', '#D4A359');
  const darkHex = '#141413';
  const lightHex = '#E6E2D3';

  const contrast = ensureBrandContrast(requestedBrandHex, darkHex, lightHex, 4.5);
  const brandHex = contrast.brandHex;
  const emblemOnBrand = contrast.emblemOnBrand;

  const durations = solveDeceleratingDurations(cuts, cutBudget, minFrames, curve);
  const sequences = [];
  let cursor = 0;

  for (let i = 0; i < durations.length; i += 1) {
    const dur = durations[i];
    const arch = ARCHETYPES[i % ARCHETYPES.length];
    const bg = arch.tone === 'brand' ? brandHex : arch.tone === 'light' ? lightHex : darkHex;
    const emblemColor =
      arch.tone === 'brand' ? emblemOnBrand : arch.tone === 'light' ? darkHex : lightHex;
    sequences.push({
      index: i,
      from: cursor,
      durationInFrames: dur,
      timestampSec: Number((cursor / fps).toFixed(3)),
      archetype: arch.id,
      surfaceTone: arch.tone,
      backgroundHex: bg,
      emblemColorHex: emblemColor,
      anchorPct: [50, 50],
      transition: 'hard-cut-0ms',
    });
    cursor += dur;
  }

  sequences.push({
    index: sequences.length,
    from: cursor,
    durationInFrames: lockupFrames,
    timestampSec: Number((cursor / fps).toFixed(3)),
    archetype: 'brand-lockup',
    surfaceTone: 'dark',
    backgroundHex: darkHex,
    emblemColorHex: lightHex,
    anchorPct: [50, 50],
    transition: 'spring-typeout-wordmark',
  });

  let wavInfo = null;
  if (typeof flags['out-wav'] === 'string' && flags['out-wav'].trim()) {
    const outPath = path.resolve(flags['out-wav'].trim());
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const wavBuf = synthesizeRatchetWav(sequences, totalFrames, fps, audioMode, 44100);
    fs.writeFileSync(outPath, wavBuf);
    wavInfo = {
      path: outPath,
      audioMode,
      sampleRate: 44100,
      channels: 1,
      bitDepth: 16,
      bytes: wavBuf.length,
      transients: sequences.length,
    };
  }

  const monotonicCheck = durations.every((d, i) => i === 0 || d >= durations[i - 1]);
  const payload = {
    spell: 'match-cut',
    fps,
    totalFrames,
    durationSeconds: Number((totalFrames / fps).toFixed(2)),
    curve,
    monotonicDeceleration: monotonicCheck,
    palette: {
      requestedBrand: requestedBrandHex,
      brand: brandHex,
      brandAdjustedForContrast: contrast.adjusted,
      dark: darkHex,
      light: lightHex,
      emblemOnBrand,
      emblemContrast: contrast.emblemContrast,
      minContrastThreshold: 4.5,
      meetsMinContrast: contrast.emblemContrast >= 4.5,
      brandVsLightContrast: contrast.brandVsLightContrast,
      brandVsDarkContrast: contrast.brandVsDarkContrast,
    },
    sequences,
    audioWav: wavInfo,
  };

  if (flags.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Match Cut Schedule · ${cuts} cuts + lockup @ ${fps}fps (${totalFrames}f / ${payload.durationSeconds}s · ${curve})`);
  console.log(`3-Color System: brand=${brandHex} | dark=${darkHex} | light=${lightHex} | emblemOnBrand=${emblemOnBrand}`);
  console.log(`Monotonic Ramp: ${durations.join('f -> ')}f -> ${lockupFrames}f [LOCKUP]\n`);
  for (const seq of sequences) {
    console.log(`  <Sequence from={${seq.from}} durationInFrames={${seq.durationInFrames}}> [${seq.archetype}] bg=${seq.backgroundHex} emblem=${seq.emblemColorHex}</Sequence>`);
  }
  if (wavInfo) {
    console.log(`\nSynthesized cut-locked percussion WAV -> ${wavInfo.path} (${wavInfo.bytes} bytes, ${wavInfo.transients} transients)`);
  }
}

main();
