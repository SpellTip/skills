#!/usr/bin/env node
/**
 * SpellTip · Jump Buffering (#101) Unified Jump Buffer + Coyote Time Resolver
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
  --buffer-ms <ms>   Pre-landing jump buffer window (default: 120)
  --coyote-ms <ms>   Post-ledge coyote grace window (default: 100)
  --fps <n>          Reference FPS (default: 60)
  --engine <target>  ts | unity | godot (default: ts)
  --json             Output structured JSON
`);
    return;
  }

  const bufferMs = numFlag(flags, 'buffer-ms', 120, 40, 220);
  const coyoteMs = numFlag(flags, 'coyote-ms', 100, 0, 200);
  const fps = numFlag(flags, 'fps', 60, 24, 240);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const bufSec = Number((bufferMs / 1000).toFixed(4));
  const coySec = Number((coyoteMs / 1000).toFixed(4));

  const snippets = {
    ts: `// Unified Jump Buffer (${bufferMs}ms) + Coyote Time (${coyoteMs}ms) @ ${fps}fps
export class PlatformerJumpResolver {
  private bufferTimer = 0;
  private coyoteTimer = 0;

  update(dt: number, isGrounded: boolean, jumpJustPressed: boolean): boolean {
    if (jumpJustPressed) this.bufferTimer = ${bufSec};
    else this.bufferTimer = Math.max(0, this.bufferTimer - dt);

    if (isGrounded) this.coyoteTimer = ${coySec};
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.bufferTimer > 0 && this.coyoteTimer > 0) {
      this.bufferTimer = 0;
      this.coyoteTimer = 0;
      return true;
    }
    return false;
  }
}`,
    unity: `public class JumpBufferResolver
{
    private float _bufferTimer;
    private float _coyoteTimer;

    public bool Update(float dt, bool isGrounded, bool jumpJustPressed)
    {
        _bufferTimer = jumpJustPressed ? ${bufSec}f : Mathf.Max(0f, _bufferTimer - dt);
        _coyoteTimer = isGrounded ? ${coySec}f : Mathf.Max(0f, _coyoteTimer - dt);

        if (_bufferTimer > 0f && _coyoteTimer > 0f)
        {
            _bufferTimer = 0f;
            _coyoteTimer = 0f;
            return true;
        }
        return false;
    }
}`,
    godot: `const JUMP_BUFFER_SEC := ${bufSec}
const COYOTE_TIME_SEC := ${coySec}
var _buffer_timer := 0.0
var _coyote_timer := 0.0

func should_jump(delta: float, grounded: bool, jump_just_pressed: bool) -> bool:
	_buffer_timer = JUMP_BUFFER_SEC if jump_just_pressed else maxf(0.0, _buffer_timer - delta)
	_coyote_timer = COYOTE_TIME_SEC if grounded else maxf(0.0, _coyote_timer - delta)
	if _buffer_timer > 0.0 and _coyote_timer > 0.0:
		_buffer_timer = 0.0
		_coyote_timer = 0.0
		return true
	return false`,
  };

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'jump-buffering', bufferMs, coyoteMs, fps, engine, code: snippets[engine] }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
