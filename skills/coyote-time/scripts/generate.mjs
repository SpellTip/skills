#!/usr/bin/env node
/**
 * SpellTip · Coyote Time (#014) Ledge-Grace Calculator & Multi-Engine Generator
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
  --ms <ms>          Coyote grace window in ms (default: 100; sweet spot 80..120)
  --fps <n>          Target frame rate for frame conversion (default: 60)
  --engine <target>  ts | unity | godot (default: ts)
  --json             Output structured JSON
`);
    return;
  }

  const ms = numFlag(flags, 'ms', 100, 30, 220);
  const fps = numFlag(flags, 'fps', 60, 24, 240);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const sec = Number((ms / 1000).toFixed(4));
  const frames = Number(((ms / 1000) * fps).toFixed(2));

  const snippets = {
    ts: `// Coyote Time: ${ms}ms (~${frames} frames @ ${fps}fps)
export class CoyoteJumpController {
  readonly durationSec = ${sec};
  private coyoteTimer = 0;

  update(dt: number, isGrounded: boolean, jumpPressed: boolean, onJump: () => void): void {
    if (isGrounded) {
      this.coyoteTimer = this.durationSec;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (jumpPressed && this.coyoteTimer > 0) {
      this.coyoteTimer = 0; // Critical: lock out double-jump within grace window
      onJump();
    }
  }
}`,
    unity: `// Coyote Time: ${ms}ms (~${frames} frames @ ${fps}fps)
public class CoyoteJump : MonoBehaviour
{
    [SerializeField] private float coyoteDuration = ${sec}f;
    private float _coyoteTimer;

    public bool TryConsumeCoyoteJump(bool isGrounded, bool jumpPressed, float dt)
    {
        _coyoteTimer = isGrounded ? coyoteDuration : Mathf.Max(0f, _coyoteTimer - dt);
        if (jumpPressed && _coyoteTimer > 0f)
        {
            _coyoteTimer = 0f;
            return true;
        }
        return false;
    }
}`,
    godot: `# Coyote Time: ${ms}ms (~${frames} frames @ ${fps}fps)
@export var coyote_duration: float = ${sec}
var _coyote_timer: float = 0.0

func try_coyote_jump(delta: float, is_on_floor_now: bool, jump_pressed: bool) -> bool:
	if is_on_floor_now:
		_coyote_timer = coyote_duration
	else:
		_coyote_timer = maxf(0.0, _coyote_timer - delta)

	if jump_pressed and _coyote_timer > 0.0:
		_coyote_timer = 0.0
		return true
	return false`,
  };

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'coyote-time', ms, seconds: sec, fps, frames, engine, code: snippets[engine] }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
