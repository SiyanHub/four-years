import { InkBrush } from '../ink/InkBrush';
import { T } from '../story/theme';
import type { GameApp } from '../core/GameApp';
import type { Gesture } from '../core/InputManager';
import { clamp } from '../core/types';
import { hash2D } from '../ink/SeededNoise';
interface Weight {
  side: number;
  text: string;
  mass: number;
  height: number;
  speed: number;
}
export class BalanceBeamPhysics {
  angle = 0;
  private vel = 0;
  fulcrum = 0;
  badTime = 0;
  private count = 0;
  private dragging = false;
  private next = 2;
  private weights: Weight[] = [];
  cleared = 0;
  constructor(
    private app: GameApp,
    private senior = false,
  ) {}
  update(dt: number) {
    this.next -= dt;
    if (this.next <= 0) {
      const n = this.count++;
      this.weights.push({
        side: n % 3 === 0 ? -1 : 1,
        text: (this.senior
          ? ['核心用户反馈', '投资人：暂不考虑', '毕业季散伙预警', '产品同质化']
          : ['高数期中', '服务器续费', '物料账单', '合作方催稿'])[n % 4],
        mass: 6 + hash2D(n, 3) * 5,
        height: -195,
        speed: 0,
      });
      this.next = this.senior ? 1.55 : 2.3;
    }
    for (const w of this.weights) {
      if (w.height < 0) {
        w.speed += 680 * dt;
        w.height += w.speed * dt;
        if (w.height >= 0) {
          w.height = 0;
          this.app.audio.sfx('stampThud');
          this.app.juice.impact(0.22);
        }
      }
    }
    let left = 13,
      right = 15;
    for (const w of this.weights)
      if (w.height >= 0) {
        if (w.side < 0) left += w.mass;
        else right += w.mass;
      }
    const acc =
      (right * (265 - this.fulcrum) - left * (265 + this.fulcrum)) * 0.00018 -
      this.angle * 1.45 -
      this.vel * (2.2 + Math.max(0, this.app.state.stats.spark - 20) * 0.012);
    this.vel += acc * dt;
    this.angle = clamp(this.angle + this.vel * dt, -0.45, 0.45);
    if (Math.abs(this.angle) > 0.36) this.badTime += dt;
  }
  private loc(w: Weight) {
    const n = this.weights.filter(
      (q) => q !== w && q.side === w.side && this.weights.indexOf(q) < this.weights.indexOf(w),
    ).length;
    return {
      x: 720 + w.side * 258,
      y: 412 + Math.sin(this.angle) * w.side * 258 - 25 - n * 37 + w.height,
    };
  }
  input(e: Gesture) {
    if (e.kind === 'up') this.dragging = false;
    if (e.kind === 'down') {
      for (const w of [...this.weights].reverse()) {
        const p = this.loc(w);
        if (Math.abs(e.x - p.x) < 84 && Math.abs(e.y - p.y) < 30) {
          this.weights.splice(this.weights.indexOf(w), 1);
          this.app.audio.sfx('cardTear');
          this.app.juice.pool.spawn('paperAsh', p.x, p.y, 5);
          this.cleared++;
          return true;
        }
      }
      if (Math.abs(e.x - 720) < 208 && e.y > 407 && e.y < 611) this.dragging = true;
    }
    if (this.dragging && (e.kind === 'down' || e.kind === 'move')) {
      this.fulcrum = clamp(e.x - 720, -140, 140);
      return true;
    }
    return false;
  }
  draw(b: InkBrush) {
    const c = b.c;
    const sy = 488 + this.fulcrum * Math.sin(this.angle);
    b.shape(
      [
        [720 + this.fulcrum, sy - 6],
        [680 + this.fulcrum, 596],
        [758 + this.fulcrum, 596],
      ],
      T.red,
      12,
    );
    b.line(504, 598, 946, 598, 2, T.wash);
    c.save();
    c.translate(720, 488);
    c.rotate(this.angle);
    b.dry(-310, 0, 310, 0, 15, T.deep, 19, 22);
    b.line(-310, -2, 310, -2, 7, T.mid, 2);
    for (const side of [-1, 1]) {
      const x = side * 258;
      b.path(
        [
          [x - 59, -62],
          [x, 0],
          [x + 60, -62],
        ],
        2,
        T.mid,
      );
      b.shape(
        [
          [x - 84, -65],
          [x + 83, -65],
          [x + 61, -53],
          [x - 60, -53],
        ],
        Math.abs(this.angle) > 0.3 && this.angle * side > 0 ? T.red : T.mid,
        5,
      );
      b.text(side === -1 ? '学业 · 绩点' : '房租 · 现金流', x, -94, 17, T.mid);
    }
    c.restore();
    for (const w of this.weights) {
      const p = this.loc(w);
      b.rect(p.x - 75, p.y - 18, 150, 34, T.warmPaper, 6, T.mid);
      b.text(w.text, p.x, p.y, 16, T.deep);
    }
  }
}
