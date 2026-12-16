#!/usr/bin/env node
/**
 * SpellTip · Smear Frames (#119) Procedural Crescent Ribbon Solver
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

const HELP = `SpellTip Smear Frames — Procedural Crescent Ribbon Solver

Usage:
  node scripts/generate.mjs [--sweep-deg 160] [--frames 2] [--inner-r 34] [--outer-r 104] [--threshold-deg 45] [--segments 12] [--engine ts|unity|godot] [--json]
`;

function buildCrescentVertices(startRad, endRad, innerR, outerR, segments) {
  const outer = [];
  const inner = [];
  const span = endRad - startRad;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const angle = startRad + span * u;
    const rOut = outerR * (0.85 + 0.15 * Math.pow(u, 0.45));
    const rIn = innerR + (outerR * 0.85 - innerR) * Math.pow(1 - u, 1.85);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    outer.push({ x: Number((cosA * rOut).toFixed(2)), y: Number((sinA * rOut).toFixed(2)), u: Number(u.toFixed(3)) });
    inner.push({ x: Number((cosA * rIn).toFixed(2)), y: Number((sinA * rIn).toFixed(2)), u: Number(u.toFixed(3)) });
  }
  return { outer, inner };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const sweepDeg = numFlag(flags, 'sweep-deg', 160, 30, 270);
  const frames = Math.round(numFlag(flags, 'frames', 2, 1, 3));
  const innerR = numFlag(flags, 'inner-r', 34, 8, 240);
  const outerR = Math.max(innerR + 12, numFlag(flags, 'outer-r', 104, 24, 480));
  const thresholdDeg = numFlag(flags, 'threshold-deg', 45, 15, 120);
  const segments = Math.round(numFlag(flags, 'segments', 12, 4, 48));
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const degPerFrame = Number((sweepDeg / frames).toFixed(1));
  const triggersSmear = degPerFrame >= thresholdDeg;
  const startRad = (-148 * Math.PI) / 180;
  const frame1EndRad = startRad + ((sweepDeg / frames) * Math.PI) / 180;
  const crescent = buildCrescentVertices(startRad, frame1EndRad, innerR, outerR, segments);

  const snippets = {
    ts: `// TypeScript Canvas — Procedural Smear Frame Crescent (${sweepDeg}deg over ${frames}F = ${degPerFrame}deg/frame)
export const SMEAR_TRIGGER_RAD = (${thresholdDeg} * Math.PI) / 180;

/** Shortest signed angular delta in [-PI, PI], safe across atan2 +-PI wrap boundaries. */
export function unwrapAngleDelta(prevAngleRad: number, currAngleRad: number): number {
  return Math.atan2(
    Math.sin(currAngleRad - prevAngleRad),
    Math.cos(currAngleRad - prevAngleRad),
  );
}

export function shouldRenderSmear(prevAngleRad: number, currAngleRad: number): boolean {
  return Math.abs(unwrapAngleDelta(prevAngleRad, currAngleRad)) >= SMEAR_TRIGGER_RAD;
}

export function drawCrescentSmear(
  ctx: CanvasRenderingContext2D,
  pivotX: number,
  pivotY: number,
  prevAngleRad: number,
  currAngleRad: number,
  innerR = ${innerR},
  outerR = ${outerR},
  segments = ${segments},
): void {
  const span = unwrapAngleDelta(prevAngleRad, currAngleRad);
  if (Math.abs(span) < SMEAR_TRIGGER_RAD) return;
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const a = prevAngleRad + span * u;
    const rOut = outerR * (0.85 + 0.15 * Math.pow(u, 0.45));
    const px = pivotX + Math.cos(a) * rOut;
    const py = pivotY + Math.sin(a) * rOut;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = segments; i >= 0; i--) {
    const u = i / segments;
    const a = prevAngleRad + span * u;
    const rIn = innerR + (outerR * 0.85 - innerR) * Math.pow(1 - u, 1.85);
    ctx.lineTo(pivotX + Math.cos(a) * rIn, pivotY + Math.sin(a) * rIn);
  }
  ctx.closePath();
  ctx.fill();
}`,
    unity: `// Unity C# — Procedural 2-Frame Smear Crescent Mesh (${degPerFrame}deg/frame >= ${thresholdDeg}deg threshold)
public static void BuildSmearMesh(Mesh mesh, float prevAngleRad, float currAngleRad, float innerR = ${innerR}f, float outerR = ${outerR}f, int segments = ${segments})
{
    float spanDeg = Mathf.DeltaAngle(prevAngleRad * Mathf.Rad2Deg, currAngleRad * Mathf.Rad2Deg);
    if (Mathf.Abs(spanDeg) < ${thresholdDeg}f) { mesh.Clear(); return; }
    float span = spanDeg * Mathf.Deg2Rad;
    var verts = new Vector3[(segments + 1) * 2];
    var uvs = new Vector2[verts.Length];
    var tris = new int[segments * 6];
    for (int i = 0; i <= segments; i++)
    {
        float u = (float)i / segments;
        float a = prevAngleRad + span * u;
        float rOut = outerR * (0.85f + 0.15f * Mathf.Pow(u, 0.45f));
        float rIn = innerR + (outerR * 0.85f - innerR) * Mathf.Pow(1f - u, 1.85f);
        float c = Mathf.Cos(a), s = Mathf.Sin(a);
        verts[i * 2] = new Vector3(c * rOut, s * rOut, 0f);
        verts[i * 2 + 1] = new Vector3(c * rIn, s * rIn, 0f);
        uvs[i * 2] = new Vector2(u, 1f);
        uvs[i * 2 + 1] = new Vector2(u, 0f);
        if (i < segments)
        {
            int b = i * 2, t = i * 6;
            tris[t] = b; tris[t + 1] = b + 2; tris[t + 2] = b + 1;
            tris[t + 3] = b + 1; tris[t + 4] = b + 2; tris[t + 5] = b + 3;
        }
    }
    mesh.Clear();
    mesh.vertices = verts;
    mesh.uv = uvs;
    mesh.triangles = tris;
}`,
    godot: `# Godot 4 GDScript — Procedural Smear Frame Polygon2D (${degPerFrame}deg/frame)
func build_smear_polygon(prev_rad: float, curr_rad: float, inner_r := ${innerR}.0, outer_r := ${outerR}.0, segments := ${segments}) -> PackedVector2Array:
	var span := angle_difference(prev_rad, curr_rad)
	if absf(rad_to_deg(span)) < ${thresholdDeg}.0:
		return PackedVector2Array()
	var pts := PackedVector2Array()
	for i in range(segments + 1):
		var u := float(i) / float(segments)
		var a := prev_rad + span * u
		var r_out := outer_r * (0.85 + 0.15 * pow(u, 0.45))
		pts.append(Vector2(cos(a) * r_out, sin(a) * r_out))
	for i in range(segments, -1, -1):
		var u := float(i) / float(segments)
		var a := prev_rad + span * u
		var r_in := inner_r + (outer_r * 0.85 - inner_r) * pow(1.0 - u, 1.85)
		pts.append(Vector2(cos(a) * r_in, sin(a) * r_in))
	return pts`,
  };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'smear-frames',
      sweepDeg,
      frames,
      degPerFrame,
      thresholdDeg,
      triggersSmear,
      innerR,
      outerR,
      segments,
      engine,
      crescent,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
