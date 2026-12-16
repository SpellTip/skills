#!/usr/bin/env node
/**
 * SpellTip · Law of Proximity (#225) — 4px Tokenized Gestalt Spacing Generator & Auditor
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

const HELP = `SpellTip Law of Proximity — 4px Tokenized Gestalt Spacing Generator & Auditor

Usage:
  node scripts/generate.mjs [--base 4] [--density compact|default|relaxed] [--audit intra,inter,pad,outer] [--format css|tailwind|json] [--json]

Examples:
  node scripts/generate.mjs --base 4 --density default --format css
  node scripts/generate.mjs --density relaxed --format tailwind
  node scripts/generate.mjs --audit 13,13,10,9 --json
`;

const DENSITY_MULTIPLIERS = {
  compact: { intra: 1, inter: 3, pad: 4, outer: 5, section: 8 },
  default: { intra: 1, inter: 3, pad: 4, outer: 6, section: 10 },
  relaxed: { intra: 1, inter: 4, pad: 5, outer: 8, section: 12 },
};

function quantize(val, base) {
  return Math.max(base, Math.round(val / base) * base);
}

function auditTuple(raw, base) {
  const parts = String(raw)
    .split(',')
    .map((s) => Number(s.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n) || n <= 0)) {
    throw new Error('--audit expects 4 positive numbers: intra,inter,pad,outer (e.g. 13,13,10,9)');
  }
  const [intra, inter, pad, outer] = parts;
  const issues = [];

  for (const [name, val] of [
    ['intra', intra],
    ['inter', inter],
    ['pad', pad],
    ['outer', outer],
  ]) {
    const rem = val % base;
    if (rem !== 0) {
      issues.push(`${name} (${val}px) is off the ${base}px grid (remainder +${rem}px)`);
    }
  }

  const rawRatio = inter / intra;
  const ratio = Number(rawRatio.toFixed(2));
  if (rawRatio < 3) {
    issues.push(`intra:inter ratio is 1:${ratio} (< 1:3 minimum) — helper caption ownership is ambiguous`);
  }
  if (!(intra < inter && inter < pad && pad < outer)) {
    issues.push(`nesting is not strictly monotonic (${intra} < ${inter} < ${pad} < ${outer} violated)`);
  }

  const recIntra = quantize(Math.min(intra, base), base);
  const recInter = Math.max(recIntra * 3, quantize(inter, base));
  const recPad = Math.max(recInter + base, quantize(pad, base));
  const recOuter = Math.max(recPad + base * 2, quantize(outer, base));

  return {
    input: { intra, inter, pad, outer },
    ratio: `1:${ratio}`,
    pass: issues.length === 0,
    issues,
    recommended: {
      intra: recIntra,
      inter: recInter,
      pad: recPad,
      outer: recOuter,
    },
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const base = Math.round(numFlag(flags, 'base', 4, 2, 16));
  const density = strFlag(flags, 'density', 'default', ['compact', 'default', 'relaxed']);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  const mult = DENSITY_MULTIPLIERS[density];
  const primitives = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((step) => ({
    token: `--sp-${step}`,
    step,
    px: step * base,
  }));

  const semantic = {
    intra: { token: '--space-intra', ref: `var(--sp-${mult.intra})`, px: mult.intra * base },
    inter: { token: '--space-inter', ref: `var(--sp-${mult.inter})`, px: mult.inter * base },
    pad: { token: '--space-pad', ref: `var(--sp-${mult.pad})`, px: mult.pad * base },
    outer: { token: '--space-outer', ref: `var(--sp-${mult.outer})`, px: mult.outer * base },
    section: { token: '--space-section', ref: `var(--sp-${mult.section})`, px: mult.section * base },
  };

  const ratio = Number((semantic.inter.px / semantic.intra.px).toFixed(2));
  const audit = flags.audit ? auditTuple(flags.audit, base) : null;

  const css = [
    `/* SpellTip Law of Proximity — ${base}px Spatial Tokens (${density} density) */`,
    ':root {',
    ...primitives.map((p) => `  ${p.token}: ${p.px}px;`),
    '',
    '  /* Gestalt proximity & monotonic nesting: intra < inter < pad < outer < section */',
    `  --space-intra: ${semantic.intra.ref};   /* ${semantic.intra.px}px — field <-> helper caption */`,
    `  --space-inter: ${semantic.inter.ref};   /* ${semantic.inter.px}px — sibling field groups (1:${ratio}) */`,
    `  --space-pad: ${semantic.pad.ref};     /* ${semantic.pad.px}px — nested card inner padding */`,
    `  --space-outer: ${semantic.outer.ref};   /* ${semantic.outer.px}px — sibling card gap */`,
    `  --space-section: ${semantic.section.ref}; /* ${semantic.section.px}px — major section break */`,
    '}',
    '',
    '.field-unit { display: flex; flex-direction: column; gap: var(--space-intra); }',
    '.field-stack { display: flex; flex-direction: column; gap: var(--space-inter); }',
    '.settings-card { padding: var(--space-pad); }',
    '.card-stack { display: flex; flex-direction: column; gap: var(--space-outer); }',
  ].join('\n');

  const tailwind = [
    `/* Tailwind CSS v4 @theme — ${base}px Gestalt Spatial Tokens (${density}) */`,
    '@theme {',
    ...primitives.map((p) => `  --spacing-sp-${p.step}: ${p.px}px;`),
    `  --spacing-intra: ${semantic.intra.px}px;`,
    `  --spacing-inter: ${semantic.inter.px}px;`,
    `  --spacing-pad: ${semantic.pad.px}px;`,
    `  --spacing-outer: ${semantic.outer.px}px;`,
    `  --spacing-section: ${semantic.section.px}px;`,
    '}',
  ].join('\n');

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'law-of-proximity',
      basePx: base,
      density,
      proximityRatio: `1:${ratio}`,
      invariant: `${semantic.intra.px}px < ${semantic.inter.px}px < ${semantic.pad.px}px < ${semantic.outer.px}px < ${semantic.section.px}px`,
      primitives,
      semantic,
      audit,
      css,
      tailwind,
    }, null, 2));
    return;
  }

  if (audit) {
    console.log(`Audit [${audit.pass ? 'PASS' : 'FAIL'}] · Ratio ${audit.ratio}`);
    for (const issue of audit.issues) {
      console.log(`  - ${issue}`);
    }
    const r = audit.recommended;
    console.log(`Recommended ${base}px hierarchy: ${r.intra}px < ${r.inter}px < ${r.pad}px < ${r.outer}px\n`);
  }

  console.log(format === 'tailwind' ? tailwind : css);
}

main();
