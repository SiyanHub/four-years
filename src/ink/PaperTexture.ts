import { surface, InkBrush, wash } from './InkBrush';
import { hash2D } from './SeededNoise';
import { T } from '../story/theme';
export function PaperTexture() {
  const a = surface(),
    c = a.getContext('2d')!,
    b = new InkBrush(c);
  c.fillStyle = T.paper;
  c.fillRect(0, 0, a.width, a.height);
  for (let i = 0; i < 1600; i++) {
    const x = hash2D(i, 1) * 1440,
      y = hash2D(i, 2) * 810;
    b.line(
      x,
      y,
      x + 2 + hash2D(i, 3) * 12,
      y + hash2D(i, 4) * 2,
      0.65,
      'rgba(74,65,48,.09)',
      i,
      0.4,
    );
  }
  for (let i = 0; i < 2200; i++)
    b.dot(hash2D(i, 5) * 1440, hash2D(i, 6) * 810, 0.4 + hash2D(i, 7), 0.55, 'rgba(55,51,44,.11)');
  for (const x of [0, 1440])
    for (const y of [0, 810]) wash(c, x, y, 530, 350, 'rgba(95,84,59,.20)', 'rgba(95,84,59,0)');
  return a;
}
