import { InkBrush, wash } from './InkBrush';
import { T } from '../story/theme';
import { hash2D } from './SeededNoise';
import { clamp, type GameState, type Point } from '../core/types';
import { paperLabel } from './ScenePaper';
const labels = [
  '名校保研',
  '大厂算法',
  '家乡选调上岸',
  '拿到天使轮',
  '准备二战',
  '海投无回音',
  '换座城生活',
];
const floors = [99, 82, 65, 48, 24, 12, 36];
const voices = [
  '我还记得第一次进实验室时，把烧杯洗破了。',
  '签字那天，我先算了到家的末班车。',
  '妈妈把单位的地址抄在了电话本上。',
  '这笔钱，刚够我们再试六个月。',
  '我把去年的准考证当作书签。',
  '第六十封邮件，我还是认真写了称呼。',
  '这次买车票，我自己挑了目的地。',
];
const lanes = [-460, -230, 0, 230, 460];
export function shaftBase(b: InkBrush) {
  const c = b.c;
  wash(c, 720, 184, 560, 344, 'rgba(255,254,244,.95)', 'rgba(241,240,230,0)');
  b.shape(
    [
      [176, 138],
      [512, 188],
      [620, 269],
      [227, 659],
      [114, 681],
    ],
    '#c3c7bc',
    5,
  );
  b.shape(
    [
      [1284, 119],
      [955, 176],
      [831, 261],
      [1190, 660],
      [1322, 681],
    ],
    '#b2b7ab',
    6,
  );
  for (let side = 0; side < 2; side++) {
    const sign = side ? 1 : -1;
    for (let i = 1; i < 14; i++) {
      const t = i / 14,
        x = 720 + sign * (104 + t * 462),
        y = 190 + 361 * t ** 1.5;
      b.dry(x, y - 32, x + sign * 52, y + 20, 8, 'rgba(61,68,59,.3)', i, 6);
    }
  }
  b.dry(168, 660, 435, 626, 18, '#787f72', 7);
  b.dry(953, 626, 1289, 666, 17, '#747b6e', 10);
}
export class ShaftPerspective {
  private vp: Point = [720, 145];
  private cars = Array.from({ length: 7 }, (_, i) => ({
    t: 0.19 + i * 0.107,
    lane: [0, 3, 1, 4, 2, 0, 3][i],
    speed: 0.037 + hash2D(i, 7) * 0.062,
    slow: 0,
  }));
  focus = -1;
  get caption() {
    return this.focus >= 0 && this.cars[this.focus].slow > 0
      ? labels[this.focus] + ' · ' + voices[this.focus]
      : '';
  }
  project(lane: number, t: number): Point {
    return [this.vp[0] + lanes[lane] * t, this.vp[1] + (810 - this.vp[1]) * t ** 1.85];
  }
  update(dt: number, nx: number, ny: number) {
    this.vp[0] += (720 + nx * 190 - this.vp[0]) * Math.min(1, dt * 5);
    this.vp[1] += (145 + ny * 90 - this.vp[1]) * Math.min(1, dt * 5);
    for (const car of this.cars) {
      car.slow = Math.max(0, car.slow - dt);
      car.t -= dt * car.speed * (car.slow > 0 ? 0.35 : 1);
      if (car.t < 0.08) car.t = 1.03;
    }
  }
  inspect(x: number, y: number) {
    let closest = Infinity,
      hit = -1;
    this.cars.forEach((c, i) => {
      const [cx, cy] = this.project(c.lane, c.t),
        d = Math.hypot(cx - x, cy - y);
      if (d < Math.max(35, c.t * 135 * 0.85) && d < closest) {
        closest = d;
        hit = i;
      }
    });
    if (hit >= 0) this.cars[hit].slow = 1.8;
    this.focus = hit;
    return hit;
  }
  draw(b: InkBrush, s: GameState) {
    const [vx, vy] = this.vp;
    for (let j = 0; j < 5; j++) {
      const [x, y] = this.project(j, 1.02);
      for (const side of [-1, 1]) {
        b.line(vx, vy, x + side * 58, y, 2.9, T.wash, j + side);
        b.dry(vx, vy, x + side * 63, y, 5, 'rgba(71,76,69,.34)', j + 3, 4);
      }
    }
    for (let i = 1; i <= 15; i++) {
      const t = 0.06 + i * 0.064,
        y = vy + (810 - vy) * t ** 1.85;
      b.line(vx - 563 * t, y, vx + 565 * t, y, 1.1 + 1.3 * t, 'rgba(70,76,67,.47)', i);
      if (i % 3 === 0)
        b.text(
          i === 15 ? 'B1F' : Math.round((1 - t) * 99) + 'F',
          vx + 584 * t,
          y,
          11 + 6 * t,
          T.wash,
          'left',
          500,
          T.mono,
        );
    }
    for (const { c, i } of this.cars.map((c, i) => ({ c, i })).sort((a, z) => a.c.t - z.c.t)) {
      const t = c.t,
        [x, y] = this.project(c.lane, t),
        w = 135 * t,
        h = 95 * t;
      for (let k = 0; k < 7; k++) {
        const xx = x - w * 0.43 + k * w * 0.14,
          len = 160 * (c.speed / 0.098) * t * (0.14 + 0.86 * hash2D(k, i));
        b.line(xx, y + h * 0.4, xx, y + h * 0.4 + len, t * 3, T.mid, k);
      }
      b.shape(
        [
          [x - w * 0.52, y - h * 0.55],
          [x + w * 0.42, y - h * 0.59],
          [x + w * 0.5, y + h * 0.41],
          [x - w * 0.5, y + h * 0.48],
        ],
        i === this.focus ? T.red : T.mid,
        i,
        1,
      );
      b.rect(x - w * 0.39, y - h * 0.44, w * 0.73, h * 0.49, '#c7cabc', i);
      b.line(x, y - h * 0.42, x, y + h * 0.36, 1, T.deep, i);
      if (t > 0.32)
        b.text(floors[i] + 'F ' + labels[i], x, y + h * 0.21, Math.max(10, 15 * t), T.paper);
    }
    if (this.focus >= 0 && this.cars[this.focus].slow > 0) {
      const car = this.cars[this.focus],
        [x, y] = this.project(car.lane, car.t);
      const bx = clamp(x + 149, 372, 1047),
        by = clamp(y - 67, 220, 547);
      b.line(x, y, bx, by, 1, T.mid);
      paperLabel(b, voices[this.focus], bx, by, 368, true);
    }
    const floor =
      s.currentTrack === 'GAMING' && s.stats.academic < 32
        ? 'B1'
        : String(Math.max(3, Math.round(s.stats.academic * 0.35 + s.stats.spark * 0.23)));
    const tail =
      s.currentTrack === 'AWAKENED'
        ? '正在爬楼梯追赶'
        : s.currentTrack === 'STARTUP'
          ? '背着包找侧门'
          : s.currentTrack === 'GAMING' && floor === 'B1'
            ? '站在井底抬头'
            : '在晨雾里站定';
    paperLabel(b, '你 · ' + floor + 'F · ' + tail, 725, 656, 300, true);
    if (s.stats.connection >= 38) {
      b.dot(665, 584, 4, 5, T.mid);
      b.line(665, 590, 662, 612, 6, T.mid);
    }
  }
}
