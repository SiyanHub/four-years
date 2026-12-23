import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import { InkBrush } from '../ink/InkBrush';
import { RevealMask } from '../ink/RevealMask';
import { T } from '../story/theme';
import { promises } from '../story/copywriting';
import { clamp, remember } from '../core/types';
import { hash2D } from '../ink/SeededNoise';
import { letter } from '../ink/Scenery';
import { heading, paperLabel } from '../ink/ScenePaper';
export class PrologueGateScene extends BaseScene {
  mask = new RevealMask(false);
  private progress = 0;
  private walked = 0;
  private choice = -1;
  private rain = 0;
  private friction = 0;
  get caption() {
    return this.phase === 'promise'
      ? promises.map((p, i) => ['左', '中', '右'][i] + ' · ' + p.label).join('\n')
      : this.phase === 'sealed'
        ? promises[this.choice].label
        : '九月初一 · 新生报到';
  }
  get group() {
    return 'prologue';
  }
  enter() {
    this.set('scratch', '按住涂抹，擦开校门前的九月晨雾');
    this.app.juice.cursor.mode = 'SCRATCH';
  }
  private reveal() {
    if (this.phase !== 'scratch') return;
    this.s.counters.fogWipedAvgPct = Math.round(this.mask.fraction * 100);
    this.set('clearing', '雾散了，翻看录取通知书背面的字');
  }
  update(dt: number) {
    this.rain += dt;
    this.friction -= dt;
    if (this.rain > 0.14) {
      this.rain = 0;
      this.app.juice.pool.spawn(
        'rainStreak',
        650 + hash2D(Math.floor(this.age * 8), 22) * 700,
        270,
        1,
        'rgba(80,86,78,.27)',
      );
    }
    if (this.phase === 'clearing' && this.time > 0.85) {
      this.set('promise', '在录取通知书背面，盖下十八岁时相信的那句话');
      this.app.juice.cursor.mode = 'GRAB';
    }
    if (this.phase === 'sealed' && this.time > 0.85) {
      this.set('door', this.app.input.touch ? '向上轻滑，迈进这道门' : '向下滚动，迈进这道门');
      this.app.juice.cursor.mode = 'DEFAULT';
    }
    if (this.phase === 'door') {
      this.walked += Math.min(Math.max(0, this.progress - this.walked), dt * 1.04);
      this.zoom = 1 + this.walked;
      if (this.walked >= 0.85) {
        this.app.audio.sfx('metroChime');
        remember(this.s, '九月 · 拖着箱子迈进校门', 'track', 0.1);
        this.app.go(1, 'white-bloom');
      }
    }
  }
  input(e: Gesture) {
    if (this.phase === 'scratch' && (e.kind === 'down' || (e.kind === 'move' && e.held))) {
      if (e.kind === 'down') {
        if (this.mask.press(e.x, e.y)) this.reveal();
      } else this.mask.wipe(e.x, e.y);
      if (this.friction <= 0) {
        this.app.audio.sfx('scratch');
        this.friction = 0.11;
        this.app.juice.pool.spawn('inkSplatter', e.x, e.y, 2, T.wash);
      }
      if (this.mask.fraction >= 0.52) this.reveal();
    }
    if (e.kind === 'up') this.mask.lift();
    if (this.phase === 'promise' && e.kind === 'down' && e.y > 356 && e.y < 561) {
      const n = Math.round((e.x - 459) / 260);
      if (n >= 0 && n < 3 && Math.abs(e.x - (459 + n * 260)) < 126) {
        this.choice = n;
        this.s.promise18 = promises[n].id;
        this.app.audio.sfx('stampThud');
        this.app.juice.impact(0.38, 28);
        this.set('sealed', '印泥未干，校门就在眼前');
      }
    }
    if (this.phase === 'door') {
      if (e.kind === 'wheel') this.progress = clamp(this.progress + Math.abs(e.dy) / 640);
      if (e.kind === 'move' && e.held)
        this.progress = clamp(this.progress + Math.max(0, -e.dy) / 260);
      if (
        (e.kind === 'down' && this.time > 2 && e.x > 720 && e.x < 1190 && e.y > 280 && e.y < 678) ||
        (e.kind === 'key' && e.key === 'Enter')
      )
        this.progress = 1;
    }
  }
  draw(b: InkBrush) {
    const c = b.c;
    if (this.phase === 'scratch' || this.phase === 'clearing')
      this.mask.draw(b, this.phase === 'scratch' ? 1 : 1 - this.time / 0.85, this.time);
    if (this.phase === 'promise' || this.phase === 'sealed') {
      c.save();
      c.fillStyle = 'rgba(240,237,227,.80)';
      c.fillRect(60, 110, 1320, 568);
      letter(b, 710, 399, 2.08, true);
      for (let i = 0; i < 3; i++) {
        const x = 459 + i * 260;
        b.stamp(['轻松', '不凡', '报答'][i], x, 429, this.choice === i ? 86 : 69, (i - 1) * 0.045);
        b.text(promises[i].label, x, 501, 17, this.choice === i ? T.red : T.deep);
      }
      c.restore();
      return;
    }
    heading(b, '序 章', '四年', '大学分叉人生 · 交互绘本', 128, 240, 103);
    b.text('九 月 初 一', 135, 418, 16, T.red, 'left');
    b.line(135, 441, 289, 441, 1, T.wash, 4);
    b.text('新 生 报 到', 135, 466, 14, T.wash, 'left');
    if (this.phase === 'door') {
      for (let i = 0; i < 4; i++)
        if (this.walked >= [0.2, 0.42, 0.64, 0.82][i]) {
          const x = 785 + i * 58,
            y = 632 - i * 41;
          b.dot(x - 9, y, 6, 13, 'rgba(54,62,56,.46)', 0.24);
          b.dot(x + 10, y - 10, 6, 12, 'rgba(54,62,56,.33)', 0.31);
        }
      if (this.time > 2) paperLabel(b, '跨入校门　↓', 958, 568, 159, true);
    }
  }
}
