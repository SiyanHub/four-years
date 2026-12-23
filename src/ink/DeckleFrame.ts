import { surface, InkBrush } from './InkBrush';
import { fbm1D, hash2D } from './SeededNoise';
import type { Point } from '../core/types';
import { T } from '../story/theme';
export function DeckleFrame() {
  const a = surface(),
    c = a.getContext('2d')!,
    b = new InkBrush(c);
  c.fillStyle = T.void;
  c.fillRect(0, 0, 1440, 810);
  const pts: Point[] = [];
  for (let x = 28; x <= 1414; x += 4) pts.push([x, 17 + fbm1D(x * 0.12, 2) * 13]);
  for (let y = 24; y <= 788; y += 4) pts.push([1413 + fbm1D(y * 0.1, 3) * 8, y]);
  for (let x = 1416; x >= 25; x -= 4) pts.push([x, 785 + fbm1D(x * 0.11, 4) * 11]);
  for (let y = 788; y >= 22; y -= 4) pts.push([21 + fbm1D(y * 0.12, 5) * 12, y]);
  c.globalCompositeOperation = 'destination-out';
  b.shape(pts, T.paper, 2, 0.4);
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 350; i++) {
    const x = hash2D(i, 12) * 1440,
      y = i % 2 ? 25 : 789;
    b.dot(x, y + (hash2D(i, 13) - 0.5) * 7, 1 + hash2D(i, 14) * 1.4, 0.6, 'rgba(15,16,18,.26)');
  }
  return a;
}
