import { T } from '../story/theme';
import type { Point } from '../core/types';
import { signedHash, hash2D } from './SeededNoise';
import { pigment, washPigment } from './InkPigment';
export type Ctx = CanvasRenderingContext2D;
export type Pigment = string | CanvasGradient | CanvasPattern;
export function surface(w = 1440, h = 810) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
export class InkBrush {
  constructor(
    public c: Ctx,
    public tick = 0,
  ) {}
  line(
    x: number,
    y: number,
    x2: number,
    y2: number,
    width = 2,
    ink: Pigment = T.deep,
    seed = 1,
    wobble = 1.05,
  ) {
    const c = this.c,
      dx = x2 - x,
      dy = y2 - y,
      len = Math.hypot(dx, dy);
    if (len < 0.1) return;
    const n = Math.max(3, Math.ceil(len / 9)),
      px = -dy / len,
      py = dx / len;
    c.beginPath();
    for (let side = 0; side < 2; side++) {
      for (let j = 0; j <= n; j++) {
        const i = side ? n - j : j,
          t = i / n,
          s = Math.sin(t * Math.PI),
          grain = signedHash(i, seed, 7),
          pulse = signedHash(i, this.tick >> 0, seed) * 0.23;
        const r =
          (grain + pulse) * wobble * s +
          (side ? -1 : 1) *
            width *
            (0.09 + 0.46 * Math.sqrt(Math.max(0, s))) *
            (0.87 + 0.13 * grain);
        const xx = x + dx * t + px * r,
          yy = y + dy * t + py * r;
        if (j === 0 && !side) c.moveTo(xx, yy);
        else
          c.quadraticCurveTo(
            xx,
            yy,
            xx + (dx / n) * (side ? -0.25 : 0.25),
            yy + (dy / n) * (side ? -0.25 : 0.25),
          );
      }
    }
    c.closePath();
    c.fillStyle = pigment(ink);
    c.fill();
  }
  path(points: Point[], width = 2, ink: Pigment = T.deep, seed = 1) {
    for (let i = 1; i < points.length; i++)
      this.line(...points[i - 1], ...points[i], width, ink, seed + i);
  }
  shape(points: Point[], ink: Pigment, seed = 1, rough = 1) {
    if (points.length < 3) return;
    const c = this.c;
    c.beginPath();
    c.moveTo(...points[0]);
    for (let j = 0; j < points.length; j++) {
      const [x, y] = points[j],
        [xx, yy] = points[(j + 1) % points.length],
        dx = xx - x,
        dy = yy - y,
        len = Math.hypot(dx, dy) || 1,
        n = Math.max(1, Math.ceil(len / 14));
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          r = i === n ? 0 : signedHash(i, j + seed, 71) * rough;
        c.lineTo(x + dx * t - (dy / len) * r, y + dy * t + (dx / len) * r);
      }
    }
    c.closePath();
    const wide = points.some(
      ([x, y]) => Math.abs(x - points[0][0]) + Math.abs(y - points[0][1]) > 65,
    );
    c.fillStyle = wide ? washPigment(c, ink) : pigment(ink);
    c.fill();
  }
  rect(x: number, y: number, w: number, h: number, fill: Pigment, seed = 1, border?: Pigment) {
    const p: Point[] = [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
    this.shape(p, fill, seed);
    if (border) this.path([...p, p[0]], 2, border, seed);
  }
  dot(x: number, y: number, rx: number, ry = rx, ink: Pigment = T.deep, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    c.fillStyle = pigment(ink);
    c.fill();
  }
  curve(a: Point, b: Point, d: Point, width = 2, color: Pigment = T.deep, seed = 1) {
    const left: Point[] = [],
      right: Point[] = [];
    const steps = Math.max(
      10,
      Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(d[0] - b[0], d[1] - b[1])) / 7),
    );
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        u = 1 - t,
        dx = 2 * u * (b[0] - a[0]) + 2 * t * (d[0] - b[0]),
        dy = 2 * u * (b[1] - a[1]) + 2 * t * (d[1] - b[1]),
        len = Math.hypot(dx, dy) || 1;
      const x = u * u * a[0] + 2 * u * t * b[0] + t * t * d[0],
        y = u * u * a[1] + 2 * u * t * b[1] + t * t * d[1],
        n = signedHash(i, seed) * 0.35 * Math.sin(Math.PI * t),
        w =
          width *
          (0.12 + 0.43 * Math.sqrt(Math.sin(Math.PI * t))) *
          (0.97 + 0.03 * signedHash(i, this.tick, seed));
      left.push([x - (dy / len) * (n + w), y + (dx / len) * (n + w)]);
      right.push([x - (dy / len) * (n - w), y + (dx / len) * (n - w)]);
    }
    this.shape([...left, ...right.reverse()], color, seed, 0.22);
  }
  dry(
    x: number,
    y: number,
    xx: number,
    yy: number,
    w: number,
    ink: Pigment = T.mid,
    seed = 1,
    count = 13,
  ) {
    const dx = xx - x,
      dy = yy - y,
      l = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < count; i++) {
      const o = signedHash(i, seed, 3) * w * 0.5,
        a = hash2D(i, seed, 4) * 0.18,
        b = 0.73 + hash2D(i, seed, 5) * 0.27;
      this.line(
        x + dx * a - (dy / l) * o,
        y + dy * a + (dx / l) * o,
        x + dx * b - (dy / l) * o,
        y + dy * b + (dx / l) * o,
        0.45 + hash2D(i, seed, 6) * 1.7,
        ink,
        seed + i,
        1.4,
      );
    }
  }
  splatter(x: number, y: number, r: number, seed = 2, color: Pigment = T.mid, n = 15) {
    for (let i = 0; i < n; i++) {
      const a = hash2D(i, seed) * Math.PI * 2,
        l = hash2D(i, seed, 8) * r;
      this.dot(
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
        0.5 + hash2D(i, seed, 9) * 2.1,
        1 + hash2D(i, seed, 10) * 1.8,
        color,
        a,
      );
    }
  }
  text(
    s: string,
    x: number,
    y: number,
    size: number,
    color: Pigment = T.deep,
    align: CanvasTextAlign = 'center',
    weight = 400,
    font = T.serif,
  ) {
    const c = this.c;
    c.save();
    c.fillStyle = pigment(color);
    c.font = weight + ' ' + size + 'px ' + font;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(s, x, y);
    c.restore();
  }
  stamp(s: string, x: number, y: number, size = 68, rot = -0.05) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    this.rect(-size / 2, -size / 2, size, size, T.red, 50);
    this.path(
      [
        [-size * 0.43, -size * 0.43],
        [size * 0.43, -size * 0.43],
        [size * 0.43, size * 0.43],
        [-size * 0.43, size * 0.43],
        [-size * 0.43, -size * 0.43],
      ],
      1.4,
      T.paper,
      22,
    );
    const chars = Array.from(s);
    if (chars.length === 4) {
      chars.forEach((v, i) =>
        this.text(
          v,
          ((i % 2) - 0.5) * size * 0.39,
          (Math.floor(i / 2) - 0.5) * size * 0.38,
          size * 0.34,
          T.paper,
          'center',
          650,
        ),
      );
    } else this.text(s, 0, 0, size / (chars.length > 1 ? 2.5 : 1.5), T.paper, 'center', 650);
    for (let i = 0; i < 32; i++)
      this.dot(
        signedHash(i, 1) * size * 0.49,
        signedHash(i, 2) * size * 0.49,
        0.5 + hash2D(i, 3) * 1.4,
        0.6,
        T.paper,
      );
    c.restore();
  }
}
export function wash(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  inner: string,
  outer: string,
) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
