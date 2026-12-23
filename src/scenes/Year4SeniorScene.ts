import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import { RevealMask } from '../ink/RevealMask';
import { ShaftPerspective } from '../ink/ShaftPerspective';
import type { InkBrush } from '../ink/InkBrush';
import { heading, paperLabel } from '../ink/ScenePaper';
import { remember, clamp } from '../core/types';
export class Year4SeniorScene extends BaseScene {
  private fog = new RevealMask(true);
  private shaft = new ShaftPerspective();
  private offered = false;
  private ready = false;
  private sound = 0;
  get caption() {
    return this.shaft.caption;
  }
  get group() {
    return 'shaft';
  }
  enter() {
    this.app.juice.cursor.mode = 'SCRATCH';
    this.set('shaft-fog', '擦去车窗上的水雾，看看同届的人去了哪里');
  }
  private open() {
    if (this.phase !== 'shaft-fog') return;
    this.s.counters.fogWipedAvgPct =
      (this.s.counters.fogWipedAvgPct + Math.round(this.fog.fraction * 100)) / 2;
    this.set('shaft-view', '靠近或轻触飞驰的电梯，听一句他们的心里话');
    this.app.juice.cursor.mode = 'DEFAULT';
    remember(this.s, '大四 · 擦开雾窗看见自己的楼层', 'climax', 0.25);
  }
  update(dt: number) {
    this.shaft.update(dt, this.app.input.nx, this.app.input.ny);
    this.sound -= dt;
    if (this.phase === 'shaft-view') {
      if (!this.offered && this.time > 2.6) {
        this.offered = true;
        this.app.opps?.offer();
      }
      if (!this.ready && this.time >= 4.5 && !this.app.opps?.active) {
        this.ready = true;
        this.app.hud.prompt('推开井道尽头的毕业门，走向六月');
      }
    }
  }
  input(e: Gesture) {
    if (this.phase === 'shaft-fog') {
      if (e.kind === 'down') {
        if (this.fog.press(e.x, e.y)) this.open();
      } else if (e.kind === 'move' && e.held) {
        this.fog.wipe(e.x, e.y);
        if (this.sound <= 0) {
          this.app.audio.sfx('scratch');
          this.sound = 0.1;
        }
      }
      if (e.kind === 'up') this.fog.lift();
      if (this.fog.fraction >= 0.6) this.open();
      return;
    }
    if (e.kind === 'down' || e.kind === 'move') this.shaft.inspect(e.x, e.y);
    if (
      this.ready &&
      ((e.kind === 'down' && e.x > 890 && e.x < 1281 && e.y > 537 && e.y < 691) ||
        (e.kind === 'wheel' && e.dy > 20) ||
        (e.kind === 'key' && e.key === 'Enter'))
    )
      this.app.go(5);
  }
  draw(b: InkBrush) {
    this.shaft.draw(b, this.s);
    if (this.phase === 'shaft-fog') this.fog.draw(b, 1, this.age);
    else if (this.time < 1) this.fog.draw(b, clamp(1 - this.time), this.age);
    heading(b, '大 四', '迷雾竖井', '从这扇窗望出去', 109, 134, 38);
    if (this.ready) paperLabel(b, '推开毕业那道门　→', 1093, 615, 235, true);
  }
}
