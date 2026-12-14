#!/usr/bin/env node
/**
 * SpellTip · Corner Correction (#103) Ceiling & Ledge Nudge Solver Generator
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
  --max-nudge-px <px>  Max forgiving lateral nudge distance (default: 6)
  --width <px>         Collider width in px (default: 16)
  --height <px>        Collider height in px (default: 24)
  --engine <target>    ts | godot (default: ts)
  --json               Output structured JSON
`);
    return;
  }

  const width = numFlag(flags, 'width', 16, 4, 256);
  const height = numFlag(flags, 'height', 24, 4, 256);
  const maxNudge = Math.round(numFlag(flags, 'max-nudge-px', Math.min(6, Math.floor(width * 0.38)), 1, Math.floor(width * 0.45)));
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'godot']);

  const ts = `// Corner Correction: collider ${width}x${height}, maxNudge=${maxNudge}px
export interface AABB { x: number; y: number; w: number; h: number; }

/**
 * Call BEFORE zeroing upward velocity when an ascending move collides overhead.
 * Returns lateral nudge delta (px) if a clean slip path exists within ±${maxNudge}px, else 0.
 */
export function resolveCeilingCornerNudge(
  nextBox: AABB,
  overlapsSolid: (box: AABB) => boolean,
  maxNudgePx = ${maxNudge},
): number {
  if (!overlapsSolid(nextBox)) return 0;
  for (let offset = 1; offset <= maxNudgePx; offset++) {
    const rightFree = !overlapsSolid({ ...nextBox, x: nextBox.x + offset });
    const leftFree = !overlapsSolid({ ...nextBox, x: nextBox.x - offset });
    if (rightFree && !leftFree) return offset;
    if (leftFree && !rightFree) return -offset;
  }
  return 0; // Solid flat ceiling or cramped tunnel -> normal head-bonk
}`;

  const godot = `# Corner Correction (Godot 2D): max_nudge = ${maxNudge}px
func try_ceiling_corner_correction(body: CharacterBody2D, dy: float, max_nudge: int = ${maxNudge}) -> bool:
	if dy >= 0.0:
		return false
	var up_motion := Vector2(0.0, dy)
	if not body.test_move(body.global_transform, up_motion):
		return false
	for step in range(1, max_nudge + 1):
		var right_xform := body.global_transform.translated(Vector2(step, 0.0))
		var left_xform := body.global_transform.translated(Vector2(-step, 0.0))
		var right_ok := not body.test_move(right_xform, up_motion)
		var left_ok := not body.test_move(left_xform, up_motion)
		if right_ok and not left_ok:
			body.global_position.x += step
			return true
		if left_ok and not right_ok:
			body.global_position.x -= step
			return true
	return false`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'corner-correction', width, height, maxNudgePx: maxNudge, engine, code: engine === 'godot' ? godot : ts }, null, 2));
    return;
  }
  console.log(engine === 'godot' ? godot : ts);
}

main();
