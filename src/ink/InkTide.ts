import { InkBrush } from './InkBrush';
import { T } from '../story/theme';
import type { Point } from '../core/types';
export function drawTide(b: InkBrush, level: number, t: number, x = 720) {
  for (let j = 0; j < 2; j++) {
    const base = 810 - level * 850 + j * 12,
      pts: Point[] = [[-20, 840]];
    for (let xx = -20; xx <= 1460; xx += 12) {
      const w =
        Math.sin(xx * 0.012 + t * 2 + j) * 7 +
        Math.sin(xx * 0.028 - t * 2) * 3 +
        Math.cos((xx - x) * 0.04 - t * 3) * Math.exp(-Math.abs(xx - x) / 140) * 8;
      pts.push([xx, base + w]);
    }
    pts.push([1460, 840]);
    b.shape(pts, j ? T.deep : 'rgba(43,45,48,.65)', 91 + j);
    if (j) b.dry(280, base + 12, 950, base + 14, 5, 'rgba(243,240,232,.11)', 72);
  }
}
