import { InkBrush } from '../ink/InkBrush';
import { hash2D, signedHash } from '../ink/SeededNoise';
import { T } from '../story/theme';
import { clamp, type Point } from '../core/types';
import type { InputManager } from '../core/InputManager';
export type ParticleKind =
  | 'rainStreak'
  | 'groundRipple'
  | 'inkSplatter'
  | 'paperAsh'
  | 'vermilionSpark'
  | 'warmSteam'
  | 'inkDrip'
  | 'stoneShard';
type P = {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  seed: number;
  color: string;
};
export class ScreenShake {
  trauma = 0;
  x = 0;
  y = 0;
  rot = 0;
  add(n: number) {
    this.trauma = clamp(this.trauma + n);
  }
  update(dt: number, t: number) {
    this.trauma = Math.max(0, this.trauma - dt * 2.6);
    const a = this.trauma ** 2,
      k = Math.floor(t * 45);
    this.x = signedHash(k, 11, 7) * 18 * a;
    this.y = signedHash(k, 29, 7) * 14 * a;
    this.rot = signedHash(k, 53, 7) * 0.012 * a;
  }
}
export class Hitstop {
  remaining = 0;
  trigger(ms: number) {
    this.remaining = Math.max(this.remaining, ms / 1000);
  }
}
export class InkParticlePool {
  private index = 0;
  private serial = 0;
  private pool: P[] = Array.from({ length: 300 }, () => ({
    kind: 'inkSplatter',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    age: 0,
    life: 0,
    size: 1,
    seed: 1,
    color: T.deep,
  }));
  spawn(kind: ParticleKind, x: number, y: number, count = 1, color: string = T.deep) {
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.index];
      this.index = (this.index + 1) % 300;
      const s = ++this.serial,
        r = hash2D(s, 1),
        v = hash2D(s, 2),
        a = hash2D(s, 3) * 6.283,
        speed = 220 + 300 * v;
      Object.assign(p, {
        kind,
        x,
        y,
        age: 0,
        seed: s,
        color,
        size: 1 + 4 * r,
        vx: Math.cos(a) * speed,
        vy: -Math.abs(Math.sin(a) * speed),
        life: 0.35 + 0.3 * r,
      });
      switch (kind) {
        case 'rainStreak':
          p.vx = -150;
          p.vy = 680 + v * 240;
          p.life = 2;
          p.size = 18 + r * 16;
          break;
        case 'groundRipple':
          p.life = 0.38;
          p.vx = p.vy = 0;
          break;
        case 'paperAsh':
          p.vy = 90 + 70 * r;
          p.life = 3 + r * 2;
          p.size = 5 + 6 * v;
          break;
        case 'warmSteam':
          p.vx = 0;
          p.vy = -35;
          p.life = 2 + r;
          p.size = 10 + 16 * r;
          break;
        case 'inkDrip':
          p.vx = 0;
          p.vy = 24 + 41 * r;
          p.life = 2;
          break;
        case 'stoneShard':
          p.vx = Math.cos((i / 6) * 6.283) * 230;
          p.vy = Math.sin((i / 6) * 6.283) * 180 - 90;
          p.size = 11 + r * 12;
          p.life = 1.15;
          break;
        case 'inkSplatter':
          p.life = 0.65 + r * 0.6;
          break;
      }
    }
  }
  update(dt: number) {
    for (const p of this.pool) {
      if (p.age >= p.life) continue;
      p.age += dt;
      if (p.kind === 'paperAsh') p.vx = Math.sin(p.age * 4.5 + p.seed) * 65;
      else if (p.kind === 'inkSplatter' || p.kind === 'stoneShard') p.vy += 900 * dt;
      else if (p.kind === 'vermilionSpark') {
        p.vx *= Math.pow(0.92, dt * 60);
        p.vy += 350 * dt;
      } else if (p.kind === 'warmSteam') p.vx = Math.sin(p.age * 2 + p.seed) * 11;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'rainStreak' && p.y > 580 + hash2D(p.seed, 6) * 180) {
        p.age = p.life;
        this.spawn('groundRipple', p.x, p.y, 1, T.wash);
      }
    }
  }
  draw(b: InkBrush) {
    const c = b.c;
    for (const p of this.pool) {
      if (p.age >= p.life) continue;
      const u = p.age / p.life;
      c.save();
      c.globalAlpha = clamp(1 - u);
      switch (p.kind) {
        case 'rainStreak':
          b.line(p.x, p.y, p.x - 5, p.y + p.size, 1.4, p.color, p.seed);
          break;
        case 'groundRipple':
          c.globalAlpha *= 0.45;
          c.beginPath();
          c.ellipse(p.x, p.y, 3 + 15 * u, 1 + 4 * u, 0, 0, 6.283);
          c.strokeStyle = p.color;
          c.stroke();
          break;
        case 'stoneShard': {
          c.translate(p.x, p.y);
          c.rotate(p.age * (p.seed % 2 ? 3 : -3));
          const s = p.size;
          b.shape(
            [
              [-s, -s * 0.35],
              [-s * 0.34, -s],
              [s * 0.65, -s * 0.56],
              [s, s * 0.22],
              [s * 0.14, s * 0.64],
            ],
            T.mid,
            p.seed,
          );
          b.line(-s, -s * 0.35, s * 0.43, -s * 0.6, 2, T.wash, p.seed);
          break;
        }
        case 'paperAsh':
          c.translate(p.x, p.y);
          c.rotate(p.age + p.seed);
          c.scale(Math.cos(p.age * 6.2 + p.seed), 1);
          b.rect(-5, -7, 10, 14, T.warmPaper, p.seed, T.wash);
          break;
        case 'warmSteam':
          c.globalAlpha *= Math.sin(u * Math.PI) * 0.25;
          b.dot(p.x, p.y, p.size, p.size * 1.3, p.color);
          break;
        case 'inkDrip':
          b.line(p.x, p.y - p.age * 12, p.x, p.y, 2, p.color);
          break;
        default:
          b.dot(
            p.x,
            p.y,
            p.size * (1 + Math.hypot(p.vx, p.vy) * 0.002),
            p.size * 0.62,
            p.color,
            Math.atan2(p.vy, p.vx),
          );
      }
      c.restore();
    }
  }
  clear() {
    for (const p of this.pool) p.life = 0;
  }
}
export class InkCursorRibbon {
  mode: 'DEFAULT' | 'SCRATCH' | 'GRAB' | 'BLADE' = 'DEFAULT';
  private hist: Point[] = [];
  private residue = 0;
  update(input: InputManager, pool: InkParticlePool) {
    const { x, y } = input,
      last = this.hist.at(-1);
    if (!last || x !== last[0] || y !== last[1]) {
      if (last) this.residue += Math.hypot(x - last[0], y - last[1]);
      this.hist.push([x, y]);
      if (this.hist.length > 14) this.hist.shift();
      if (this.mode === 'BLADE' && input.isDown && this.residue > 16) {
        pool.spawn('vermilionSpark', x, y, 2, T.red);
        this.residue = 0;
      }
    } else if (this.hist.length > 1) this.hist.shift();
  }
  draw(b: InkBrush, i: InputManager) {
    if (i.touch && !i.isDown) return;
    const c = b.c,
      blade = this.mode === 'BLADE' && i.isDown;
    for (let n = 1; n < this.hist.length; n++) {
      const a = n / this.hist.length;
      c.save();
      c.globalAlpha = blade ? a : 0.32 * a;
      b.line(
        ...this.hist[n - 1],
        ...this.hist[n],
        (blade && i.speed > 450 ? 8 : 3.2) * a,
        blade ? T.red : T.deep,
        n,
      );
      if (blade && i.speed > 450)
        b.dry(...this.hist[n - 1], ...this.hist[n], 1.6 * a, T.paper, n, 2);
      c.restore();
    }
    if (this.mode === 'SCRATCH' && i.isDown) {
      c.save();
      c.setLineDash([3, 8]);
      c.lineDashOffset = -b.tick % 9;
      c.strokeStyle = T.red;
      c.beginPath();
      c.ellipse(i.x, i.y, 56, 55, 0, 0, 6.283);
      c.stroke();
      c.restore();
    } else if (this.mode === 'GRAB' && !i.isDown) {
      b.text('[   ]', i.x, i.y, 20, T.red);
    }
    b.dot(i.x, i.y, 3.5, 2.8, blade || i.isDown ? T.red : T.deep, -0.5);
  }
}
export class JuiceSystem {
  shake = new ScreenShake();
  stop = new Hitstop();
  pool = new InkParticlePool();
  cursor = new InkCursorRibbon();
  impact(t: number, ms = 0) {
    this.shake.add(t);
    this.stop.trigger(ms);
  }
}
