import { surface, InkBrush } from './InkBrush';
import { hash2D } from './SeededNoise';
import { clamp } from '../core/types';
export class RevealMask {
  private mask = surface();
  private context = this.mask.getContext('2d')!;
  private cells = new Uint8Array(32 * 18);
  private covered = 0;
  private total = 0;
  private last?: [number, number];
  private taps = 0;
  constructor(private window: boolean) {
    const c = this.context;
    const g = c.createLinearGradient(0, 0, 1440, 710);
    g.addColorStop(0, window ? 'rgba(235,236,228,.95)' : 'rgba(243,240,232,.20)');
    g.addColorStop(0.51, window ? 'rgba(218,222,216,.96)' : 'rgba(239,239,231,.63)');
    g.addColorStop(1, window ? 'rgba(224,226,218,.91)' : 'rgba(225,229,222,.32)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1440, 810);
    for (let j = 3; j < 15; j++) for (let i = 5; i < 27; i++) this.total++;
    const b = new InkBrush(c);
    for (let i = 0; i < 140; i++) {
      const x = hash2D(i, 10) * 1440,
        y = hash2D(i, 11) * 810;
      b.dry(x, y, x + 30 + hash2D(i, 12) * 80, y + 2, 4, 'rgba(245,244,236,.19)', i, 4);
    }
  }
  get fraction() {
    return this.covered / this.total;
  }
  press(x: number, y: number) {
    this.taps++;
    this.last = undefined;
    this.wipe(x, y);
    return this.taps >= 10;
  }
  lift() {
    this.last = undefined;
  }
  wipe(x: number, y: number) {
    const a = this.last ?? [x, y],
      n = Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / 22));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.dab(a[0] + (x - a[0]) * t, a[1] + (y - a[1]) * t);
    }
    this.last = [x, y];
  }
  private dab(x: number, y: number) {
    const c = this.context,
      r = 58;
    c.save();
    c.globalCompositeOperation = 'destination-out';
    const g = c.createRadialGradient(x, y, 12, x, y, r);
    g.addColorStop(0, '#000');
    g.addColorStop(0.72, 'rgba(0,0,0,.95)');
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
    for (
      let j = Math.max(3, Math.floor((y - r) / 45));
      j <= Math.min(14, Math.floor((y + r) / 45));
      j++
    )
      for (
        let i = Math.max(5, Math.floor((x - r) / 45));
        i <= Math.min(26, Math.floor((x + r) / 45));
        i++
      ) {
        const k = j * 32 + i;
        if (!this.cells[k] && Math.hypot((i + 0.5) * 45 - x, (j + 0.5) * 45 - y) < r) {
          this.cells[k] = 1;
          this.covered++;
        }
      }
  }
  draw(b: InkBrush, opacity: number, t: number) {
    const c = b.c;
    c.save();
    c.globalAlpha = clamp(opacity);
    c.drawImage(this.mask, 0, 0);
    if (this.window) {
      for (let i = 0; i < 14; i++) {
        const x = 160 + hash2D(i, 64) * 1110,
          y = 145 + ((hash2D(i, 3) * 520 + t * (8 + hash2D(i, 2) * 9)) % 500);
        if (this.cells[Math.floor(y / 45) * 32 + Math.floor(x / 45)]) continue;
        b.line(x, y - 23, x + 1, y, 2, 'rgba(116,126,120,.30)', i);
        b.dot(x, y, 2.6, 4.2, 'rgba(241,242,233,.9)');
      }
    }
    c.restore();
  }
}
