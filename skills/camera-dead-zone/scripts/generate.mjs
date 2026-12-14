#!/usr/bin/env node
/**
 * SpellTip · Camera Dead Zone (#121) Framerate-Independent 2D Camera Generator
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
  --deadzone-w <units>  Dead-zone width (default: 120)
  --deadzone-h <units>  Dead-zone height (default: 80)
  --lookahead <units>   Directional horizontal look-ahead distance (default: 60)
  --lambda <rate>       Exponential damping rate 2..20 (default: 8)
  --engine <target>     ts | unity | godot (default: ts)
  --json                Output structured JSON
`);
    return;
  }

  const dzW = numFlag(flags, 'deadzone-w', 120, 0.1, 1000);
  const dzH = numFlag(flags, 'deadzone-h', 80, 0.1, 1000);
  const lookahead = numFlag(flags, 'lookahead', 60, 0, 500);
  const lambda = numFlag(flags, 'lambda', 8, 1, 30);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);

  const snippets = {
    ts: `// Camera Dead Zone (${dzW}x${dzH}) + Look-Ahead (${lookahead}) + Framerate-Independent Damping (λ=${lambda})
export class DeadZoneCamera2D {
  x = 0;
  y = 0;
  private focusX = 0;
  private focusY = 0;
  private currentLookAhead = 0;

  readonly halfW = ${dzW / 2};
  readonly halfH = ${dzH / 2};
  readonly lookAheadDist = ${lookahead};
  readonly dampLambda = ${lambda};

  update(dt: number, targetX: number, targetY: number, facingDir: -1 | 0 | 1): { x: number; y: number } {
    // 1. Only shift focus anchor when target leaves dead-zone box
    if (targetX > this.focusX + this.halfW) this.focusX = targetX - this.halfW;
    else if (targetX < this.focusX - this.halfW) this.focusX = targetX + this.halfW;

    if (targetY > this.focusY + this.halfH) this.focusY = targetY - this.halfH;
    else if (targetY < this.focusY - this.halfH) this.focusY = targetY + this.halfH;

    // 2. Smooth directional look-ahead
    const lookAlpha = 1 - Math.exp(-3.5 * dt);
    const desiredLook = facingDir === 0 ? this.currentLookAhead : facingDir * this.lookAheadDist;
    this.currentLookAhead += (desiredLook - this.currentLookAhead) * lookAlpha;

    // 3. Framerate-independent exponential smoothing (identical at 60Hz & 144Hz)
    const followAlpha = 1 - Math.exp(-this.dampLambda * dt);
    this.x += (this.focusX + this.currentLookAhead - this.x) * followAlpha;
    this.y += (this.focusY - this.y) * followAlpha;
    return { x: this.x, y: this.y };
  }
}`,
    unity: `public class DeadZoneCamera2D : MonoBehaviour
{
    public Vector2 deadZoneHalf = new Vector2(${dzW / 2}f, ${dzH / 2}f);
    public float lookAheadDist = ${lookahead}f;
    public float dampLambda = ${lambda}f;
    private Vector2 _focus;
    private float _lookAhead;

    public Vector2 Step(Vector2 target, float facingDir, float dt)
    {
        if (target.x > _focus.x + deadZoneHalf.x) _focus.x = target.x - deadZoneHalf.x;
        else if (target.x < _focus.x - deadZoneHalf.x) _focus.x = target.x + deadZoneHalf.x;
        if (target.y > _focus.y + deadZoneHalf.y) _focus.y = target.y - deadZoneHalf.y;
        else if (target.y < _focus.y - deadZoneHalf.y) _focus.y = target.y + deadZoneHalf.y;

        _lookAhead = Mathf.Lerp(_lookAhead, facingDir * lookAheadDist, 1f - Mathf.Exp(-3.5f * dt));
        float alpha = 1f - Mathf.Exp(-dampLambda * dt);
        Vector2 pos = Vector2.Lerp(transform.position, new Vector2(_focus.x + _lookAhead, _focus.y), alpha);
        return pos;
    }
}`,
    godot: `extends Camera2D
@export var deadzone_half := Vector2(${dzW / 2}, ${dzH / 2})
@export var lookahead_dist := ${lookahead}.0
@export var damp_lambda := ${lambda}.0
var _focus := Vector2.ZERO
var _lookahead := 0.0

func step_camera(target: Vector2, facing_dir: float, delta: float) -> void:
	_focus.x = clampf(_focus.x, target.x - deadzone_half.x, target.x + deadzone_half.x)
	_focus.y = clampf(_focus.y, target.y - deadzone_half.y, target.y + deadzone_half.y)
	_lookahead = lerpf(_lookahead, facing_dir * lookahead_dist, 1.0 - exp(-3.5 * delta))
	var alpha := 1.0 - exp(-damp_lambda * delta)
	global_position = global_position.lerp(Vector2(_focus.x + _lookahead, _focus.y), alpha)`,
  };

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'camera-dead-zone', deadzoneW: dzW, deadzoneH: dzH, lookahead, lambda, engine, code: snippets[engine] }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
