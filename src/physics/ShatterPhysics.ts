import type { Point } from '../core/types';
import { clamp } from '../core/types';
import type { Gesture } from '../core/InputManager';
import type { GameApp } from '../core/GameApp';
import { InkBrush } from '../ink/InkBrush';
import { hash2D, signedHash } from '../ink/SeededNoise';
import { T } from '../story/theme';
interface Card {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  seed: number;
  vy: number;
  ang: number;
  phase: number;
}
interface Half extends Card {
  points: Point[];
  vx: number;
  spin: number;
  life: number;
}
function split(w: number, h: number, angle: number, seed: number): Point[][] {
  const dx = Math.cos(angle),
    dy = Math.sin(angle),
    nx = -dy,
    ny = dx,
    rect: Point[] = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];
  return [-1, 1].map((side) => {
    const poly: Point[] = [];
    for (let i = 0; i < 4; i++) {
      const a = rect[i],
        b = rect[(i + 1) % 4],
        u = (a[0] * nx + a[1] * ny) * side,
        v = (b[0] * nx + b[1] * ny) * side;
      if (u >= 0) poly.push(a);
      if (u < 0 !== v < 0) {
        const t = u / (u - v);
        poly.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    const out: Point[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      out.push(a);
      if (Math.abs(a[0] * nx + a[1] * ny) < 0.01 && Math.abs(b[0] * nx + b[1] * ny) < 0.01) {
        const dir = a[0] * dx + a[1] * dy < b[0] * dx + b[1] * dy;
        for (let j = 1; j < 7; j++) {
          const d = signedHash(dir ? j : 7 - j, seed) * 3;
          out.push([
            a[0] + ((b[0] - a[0]) * j) / 7 + nx * d,
            a[1] + ((b[1] - a[1]) * j) / 7 + ny * d,
          ]);
        }
      }
    }
    return out;
  });
}
export class ShatterPhysics {
  cards: Card[] = [];
  private halves: Half[] = [];
  private serial = 0;
  hits = 0;
  constructor(private app: GameApp) {}
  add(label: string, x: number, y: number, w = 192, h = 64, vy = 0) {
    const n = ++this.serial;
    this.cards.push({
      label,
      x,
      y,
      w,
      h,
      seed: n,
      vy,
      ang: signedHash(n, 4) * 0.045,
      phase: hash2D(n, 7) * 6.28,
    });
  }
  update(dt: number) {
    for (const c of this.cards) {
      c.y += dt * c.vy;
      c.phase += dt * 0.8;
    }
    this.cards = this.cards.filter((c) => c.y < 770);
    for (const p of this.halves) {
      p.vy += 1150 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.ang += p.spin * dt;
      p.life -= dt;
    }
    this.halves = this.halves.filter((p) => p.life > 0 && p.y < 850);
  }
  input(e: Gesture) {
    const slash = e.kind === 'move' && e.held && e.speed > 100;
    if (e.kind !== 'down' && !slash) return 0;
    let hits = 0;
    for (const c of [...this.cards].reverse()) {
      const dx = e.x - e.px,
        dy = e.y - e.py;
      const t = slash
        ? clamp(((c.x - e.px) * dx + (c.y - e.py) * dy) / (dx * dx + dy * dy || 1))
        : 1;
      if (
        Math.abs(e.px + t * dx - c.x) > c.w * 0.5 + 11 ||
        Math.abs(e.py + t * dy - c.y) > c.h * 0.5 + 10
      )
        continue;
      const angle = slash ? Math.atan2(dy, dx) - c.ang : -0.5 + signedHash(c.seed, 9) * 0.45,
        parts = split(c.w, c.h, angle, c.seed);
      this.cards.splice(this.cards.indexOf(c), 1);
      parts.forEach((poly, i) =>
        this.halves.push({
          ...c,
          points: poly,
          vx: (i ? 1 : -1) * 140,
          vy: -105,
          spin: (i ? 1 : -1) * 3.2,
          life: 1.7,
        }),
      );
      this.app.juice.pool.spawn('inkSplatter', c.x, c.y, 10, T.mid);
      this.app.audio.sfx('cardTear');
      this.app.juice.impact(0.26, 28);
      this.app.state.counters.cardsShattered++;
      this.hits++;
      hits++;
      if (!slash) break;
    }
    return hits;
  }
  private face(b: InkBrush, c: Card) {
    b.rect(-c.w / 2, -c.h / 2, c.w, c.h, '#ede9dd', c.seed, T.wash);
    b.line(-c.w / 2 + 7, -c.h / 2 + 6, -c.w / 2 + 7, c.h / 2 - 6, 3, T.red, c.seed);
    b.text(c.label, 2, 1, c.label.length > 10 ? 16 : 20, T.mid);
  }
  draw(b: InkBrush) {
    const ctx = b.c;
    for (const c of this.cards) {
      ctx.save();
      ctx.translate(c.x, c.y + Math.sin(c.phase) * 2);
      ctx.rotate(c.ang);
      this.face(b, c);
      ctx.restore();
    }
    for (const p of this.halves) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang);
      ctx.beginPath();
      p.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.clip();
      this.face(b, p);
      ctx.restore();
    }
  }
}
