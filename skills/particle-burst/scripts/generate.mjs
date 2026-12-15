#!/usr/bin/env node
/**
 * SpellTip · Particle Burst (#116) Zero-GC Pooled Directional Emitter Generator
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
  --pool <n>         Fixed preallocated ring-buffer capacity (default: 96)
  --count <n>        Particles emitted per burst (default: 18)
  --spread-deg <deg> Half-angle around surface normal in degrees (default: 35)
  --speed <px/s>     Base launch speed in px/s (default: 260)
  --drag <rate>      Exponential velocity drag coefficient (default: 3.4)
  --gravity <px/s2>  Downward gravity acceleration (default: 580)
  --engine <target>  ts | unity | godot (default: ts)
  --json             Output structured JSON
`);
    return;
  }

  const pool = Math.round(numFlag(flags, 'pool', 96, 16, 2048));
  const count = Math.round(numFlag(flags, 'count', 18, 4, 128));
  const spreadDeg = numFlag(flags, 'spread-deg', 35, 5, 90);
  const speed = numFlag(flags, 'speed', 260, 40, 2000);
  const drag = numFlag(flags, 'drag', 3.4, 0, 15);
  const gravity = numFlag(flags, 'gravity', 580, 0, 3000);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const spreadRad = Number(((spreadDeg * Math.PI) / 180).toFixed(4));
  const maxConcurrentBursts = Math.floor(pool / count);

  const snippets = {
    ts: `// Particle Burst: ${pool}-slot zero-GC ring pool, ${count} sparks @ normal ±${spreadDeg}deg
export interface PooledParticle {
  active: boolean; x: number; y: number; vx: number; vy: number;
  age: number; life: number; size: number;
}

export class ParticleBurstPool {
  readonly pool: PooledParticle[] = Array.from({ length: ${pool} }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 0.3, size: 3,
  }));
  private cursor = 0;

  emit(contactX: number, contactY: number, normalAngleRad: number, count = ${count}): void {
    const spreadRad = ${spreadRad}; // ±${spreadDeg}deg
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % this.pool.length;
      const angle = normalAngleRad + (Math.random() * 2 - 1) * spreadRad;
      const spd = ${speed} * (0.5 + Math.random() * 0.85);
      p.active = true;
      p.x = contactX; p.y = contactY;
      p.vx = Math.cos(angle) * spd; p.vy = Math.sin(angle) * spd;
      p.age = 0; p.life = 0.20 + Math.random() * 0.24;
      p.size = 2 + Math.floor(Math.random() * 3);
    }
  }

  step(dt: number, floorY?: number): void {
    const damp = Math.exp(-${drag} * Math.min(dt, 0.05));
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) { p.active = false; continue; }
      p.vx *= damp;
      p.vy = p.vy * damp + ${gravity} * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (floorY !== undefined && p.y > floorY) {
        p.y = floorY; p.vy *= -0.35; p.vx *= 0.72;
      }
    }
  }
}`,
    unity: `// Unity C# — Pooled Directional Particle Burst (${count} sparks, ±${spreadDeg}deg cone, drag ${drag}/s, gravity ${gravity} px/s²)
public void ConfigureContactBurst(ParticleSystem ps, float pixelsPerUnit = 100f)
{
    var main = ps.main;
    main.maxParticles = ${pool};
    // Convert calibrated downward acceleration (${gravity} px/s²) into Unity gravityModifier (g = 9.81 m/s²)
    main.gravityModifier = (${gravity}f / pixelsPerUnit) / 9.81f;

    var limitVel = ps.limitVelocityOverLifetime;
    limitVel.enabled = ${drag > 0 ? 'true' : 'false'};
    limitVel.drag = ${drag}f;
    limitVel.multiplyDragByParticleVelocity = true;
}

public void EmitContactBurst(ParticleSystem ps, Vector2 contactPoint, Vector2 surfaceNormal, float pixelsPerUnit = 100f)
{
    var emit = new ParticleSystem.EmitParams { position = contactPoint, applyShapeToPosition = false };
    float baseAngle = Mathf.Atan2(surfaceNormal.y, surfaceNormal.x);
    for (int i = 0; i < ${count}; i++)
    {
        float rad = baseAngle + Random.Range(-${spreadDeg}f, ${spreadDeg}f) * Mathf.Deg2Rad;
        float spd = (${speed}f / pixelsPerUnit) * Random.Range(0.5f, 1.35f);
        emit.velocity = new Vector3(Mathf.Cos(rad) * spd, Mathf.Sin(rad) * spd, 0f);
        emit.startLifetime = Random.Range(0.20f, 0.44f);
        ps.Emit(emit, 1); // Zero-GC emission from preallocated maxParticles = ${pool}
    }
}`,
    godot: `# Godot 4 GDScript — Directional Contact Particle Burst (normal ±${spreadDeg}deg)
func emit_contact_burst(particles: GPUParticles2D, contact_pos: Vector2, surface_normal: Vector2) -> void:
	particles.global_position = contact_pos
	particles.amount = ${count}
	var mat := particles.process_material as ParticleProcessMaterial
	mat.direction = Vector3(surface_normal.x, surface_normal.y, 0.0)
	mat.spread = ${spreadDeg}.0
	mat.initial_velocity_min = ${Math.round(speed * 0.5)}.0
	mat.initial_velocity_max = ${Math.round(speed * 1.35)}.0
	mat.damping_min = ${drag}
	mat.gravity = Vector3(0.0, ${gravity}.0, 0.0)
	particles.restart()
	particles.emitting = true`,
  };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'particle-burst',
      pool,
      count,
      spreadDeg,
      spreadRad,
      speed,
      drag,
      gravity,
      maxConcurrentBursts,
      engine,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
