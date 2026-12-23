import { InkBrush } from '../ink/InkBrush';
import { hash2D } from '../ink/SeededNoise';
import type { Gesture } from '../core/InputManager';
import type { GameApp } from '../core/GameApp';
import { T } from '../story/theme';
import { clamp } from '../core/types';
type Window = { x: number; y: number; age: number; level: number; exit: number };
export class PopupFloodEngine {
  closed = 0;
  private serial = 0;
  private pending: { t: number; x: number; y: number; level: number }[] = [];
  private windows: Window[] = [
    { x: 646, y: 335, age: 1, level: 0, exit: -1 },
    { x: 856, y: 468, age: 1, level: 0, exit: -1 },
  ];
  private page = 0;
  constructor(
    private app: GameApp,
    private senior = false,
  ) {}
  update(dt: number, t: number) {
    for (const w of this.windows) {
      w.age += dt;
      if (w.exit >= 0) {
        w.exit += dt;
        w.x -= dt * 190;
        w.y += dt * 240;
      }
    }
    this.windows = this.windows.filter((w) => w.exit < 0.38);
    for (const v of this.pending) v.t -= dt;
    for (const v of this.pending.filter((p) => p.t <= 0)) {
      this.windows.push({ x: v.x, y: v.y, age: 0, level: v.level, exit: -1 });
      this.app.audio.sfx('popupBeep');
      this.app.juice.impact(0.14);
    }
    this.pending = this.pending.filter((p) => p.t > 0);
    const page = Math.floor(t / 0.35);
    if (page !== this.page) {
      this.page = page;
      this.app.juice.pool.spawn('paperAsh', 327, 279, 1);
      if (page % 3 === 0) this.app.audio.sfx('calendarFlip');
    }
  }
  input(e: Gesture) {
    if (e.kind !== 'down') return false;
    for (let i = this.windows.length - 1; i >= 0; i--) {
      const w = this.windows[i];
      if (w.exit >= 0 || Math.abs(e.x - (w.x + 123)) > 36 || Math.abs(e.y - (w.y - 51)) > 33)
        continue;
      this.closed++;
      this.app.state.counters.popupsClosed++;
      w.exit = 0;
      this.app.audio.sfx('cardTear');
      this.app.juice.pool.spawn('paperAsh', e.x, e.y, 3);
      if (this.closed <= 6 || this.senior) {
        const n = this.closed <= 6 && !this.senior ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const k = ++this.serial;
          this.pending.push({
            t: 0.22,
            x: clamp(w.x + (j ? 95 : -95) + hash2D(k, 4) * 34, 345, 1100),
            y: clamp(w.y + (hash2D(k, 6) - 0.49) * 161, 267, 545),
            level: w.level + 1,
          });
        }
      }
      return true;
    }
    return false;
  }
  draw(b: InkBrush, t: number) {
    const titles = this.senior
      ? ['清考通知', '学分预警：差 14 分', '室友全部签完三方', '补考登记', '领取复习材料']
      : ['再来一把', '赢了这把就睡', '掉分了不能忍', '最后一把！'];
    b.rect(235, 214, 137, 119, T.paper, 8, T.wash);
    b.text('校园月历', 303, 236, 15, T.wash);
    b.text(((8 + Math.min(9, this.page)) % 12) + 1 + ' 月', 302, 286, 32, T.deep);
    for (const w of this.windows) {
      const c = b.c;
      c.save();
      c.translate(w.x, w.y);
      if (w.exit >= 0) {
        c.rotate(-w.exit * 0.7);
        c.globalAlpha = clamp(1 - w.exit / 0.38);
      }
      const z = 1 - 0.4 * Math.exp(-12 * w.age) * Math.cos(w.age * 18);
      c.scale(z, z);
      b.rect(-149, -73, 298, 146, '#e6e5da', 20, T.mid);
      b.rect(-149, -73, 298, 39, this.senior ? '#8c4a42' : T.blue);
      b.text(this.senior ? '教务通知' : '桌面消息', -130, -54, 14, T.paper, 'left');
      b.text('×', 123, -53, 24, T.paper);
      b.text(titles[w.level % titles.length], 0, 11, 22, T.deep);
      b.text(
        this.senior ? '毕业倒计时' : '在线 · ' + String(1 + Math.floor(t)) + ' 分钟',
        0,
        48,
        13,
        T.wash,
      );
      c.restore();
    }
  }
}
