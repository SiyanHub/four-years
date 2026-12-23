import type { TransitionType } from './types';
import { clamp } from './types';
import { InkBrush, wash, surface } from '../ink/InkBrush';
import { drawTide } from '../ink/InkTide';
import { T } from '../story/theme';
const timings: Record<TransitionType, [number, number]> = {
  'white-bloom': [1.1, 0.48],
  'ink-flood': [1.2, 0.62],
  'crimson-slash': [1.35, 0.24],
  'door-open': [1.3, 0.2],
  'fade-black': [0.75, 0.37],
};
export class TransitionManager {
  private oldPaper?: HTMLCanvasElement;
  private conditioning() {
    if (this.oldPaper) return this.oldPaper;
    const a = surface(),
      b = new InkBrush(a.getContext('2d')!);
    const c = b.c;
    c.fillStyle = T.deep;
    c.fillRect(0, 0, 1440, 810);
    for (const [x, y, w, label] of [
      [395, 563, 208, '✓ 真懂事'],
      [741, 410, 240, '偏离标准答案'],
      [1080, 250, 274, '距离高考还有 30 天'],
    ] as const) {
      c.save();
      c.translate(x, y);
      c.rotate(-0.085);
      b.rect(
        -w / 2,
        -34,
        w,
        68,
        'rgba(39,40,41,.9)',
        38,
        label.startsWith('距离') ? T.wash : T.red,
      );
      b.text(label, 0, 1, 27, label.startsWith('距离') ? '#c6c6bc' : T.red);
      c.restore();
    }
    b.dry(296, 641, 1209, 204, 9, 'rgba(237,236,225,.18)', 42, 13);
    this.oldPaper = a;
    return a;
  }
  kind: TransitionType = 'fade-black';
  t = 0;
  active = false;
  private switched = false;
  private change = () => {};
  start(k: TransitionType, change: () => void) {
    if (this.active) return;
    this.kind = k;
    this.t = 0;
    this.active = true;
    this.switched = false;
    this.change = change;
  }
  update(dt: number) {
    if (!this.active) return;
    this.t += dt;
    const [end, mid] = timings[this.kind];
    if (!this.switched && this.t >= mid) {
      this.switched = true;
      this.change();
    }
    if (this.t >= end) this.active = false;
  }
  draw(b: InkBrush) {
    if (!this.active) return;
    const c = b.c,
      t = this.t;
    c.save();
    switch (this.kind) {
      case 'fade-black':
        c.globalAlpha = t < 0.35 ? clamp(t / 0.35) : 1 - clamp((t - 0.4) / 0.35);
        c.fillStyle = T.void;
        c.fillRect(0, 0, 1440, 810);
        break;
      case 'white-bloom': {
        const a = t < 0.45 ? clamp(t / 0.45) : 1 - clamp((t - 0.65) / 0.45);
        wash(
          c,
          920,
          410,
          120 + 2200 * a,
          80 + 1400 * a,
          'rgba(250,248,242,' + a + ')',
          'rgba(250,248,242,0)',
        );
        c.globalAlpha = a * a;
        c.fillStyle = '#FAF8F2';
        c.fillRect(0, 0, 1440, 810);
        break;
      }
      case 'ink-flood':
        drawTide(
          b,
          t < 0.55 ? clamp(t / 0.55) ** 1.6 * 1.12 : 1.12 * (1 - clamp((t - 0.72) / 0.48)),
          t * 4,
        );
        break;
      case 'crimson-slash': {
        const u = clamp((t - 0.24) / 0.71);
        c.globalAlpha = 1 - clamp((t - 0.95) / 0.4);
        const page = this.conditioning();
        for (const side of [-1, 1]) {
          c.save();
          c.translate(side * 76 * u, side * 164 * u);
          c.beginPath();
          c.moveTo(-20, 744);
          c.lineTo(1460, 67);
          c.lineTo(1460, side < 0 ? -30 : 840);
          c.lineTo(-20, side < 0 ? -30 : 840);
          c.closePath();
          c.clip();
          c.drawImage(page, 0, 0);
          c.restore();
        }
        if (t > 0.18 && t < 0.24) {
          c.fillStyle = 'rgba(200,52,42,.7)';
          c.fillRect(0, 0, 1440, 810);
        }
        if (t < 0.28) {
          b.dry(120, 680, 1320, 130, t < 0.18 ? 6 : 42, t < 0.18 ? T.paper : T.red, 2, 27);
        }
        if (t > 0.24) {
          c.globalAlpha *= Math.sin(clamp((t - 0.24) / 1.1) * Math.PI);
          b.rect(413, 368, 614, 67, 'rgba(243,240,232,.92)', 15);
          b.text('人生没有标准答案，这一题我自己写。', 720, 400, 33, T.deep);
          b.dry(340, 470, 1120, 320, 12, T.red, 7);
        }
        break;
      }
      case 'door-open': {
        let u = clamp((t - 0.2) / 0.95);
        u = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
        const w = (1 - u) * 723;
        b.shape(
          [
            [0, 0],
            [w, 0],
            [w, 810],
            [0, 810],
          ],
          T.deep,
        );
        b.shape(
          [
            [1440 - w, 0],
            [1440, 0],
            [1440, 810],
            [1440 - w, 810],
          ],
          T.deep,
        );
        if (t < 0.2) b.line(720, 90, 720, 730, 4, T.paper);
        if (u > 0 && u < 1)
          b.shape(
            [
              [720 - 40 * u, 550],
              [720 + 40 * u, 550],
              [720 + 400 * u, 810],
              [720 - 400 * u, 810],
            ],
            'rgba(243,240,232,.35)',
          );
        break;
      }
    }
    c.restore();
  }
}
