import { InkBrush, wash } from './InkBrush';
import { T } from '../story/theme';
export function heading(
  b: InkBrush,
  kicker: string,
  title: string,
  sub = '',
  x = 110,
  y = 165,
  size = 44,
) {
  const ky = y - Math.max(25, size * 0.43);
  if (size < 62)
    wash(b.c, x + 100, y + 11, 213, 59, 'rgba(243,240,232,.94)', 'rgba(243,240,232,0)');
  b.line(x, ky, x + 36, ky, 2, T.red, 7);
  b.text(kicker, x + 47, ky, 14, T.red, 'left', 600);
  b.text(title, x, y + 21, size, T.deep, 'left', 650);
  if (sub) b.text(sub, x, y + size + 18, 17, T.wash, 'left');
}
export function paperLabel(
  b: InkBrush,
  s: string,
  x: number,
  y: number,
  w: number,
  active = false,
) {
  const c = b.c;
  c.save();
  b.shape(
    [
      [x - w / 2, y - 18],
      [x + w / 2 - 2, y - 18],
      [x + w / 2, y + 16],
      [x - w / 2 + 2, y + 18],
    ],
    active ? '#e9ded1' : 'rgba(243,240,232,.93)',
    21,
  );
  b.line(x - w / 2, y + 17, x + w / 2, y + 15, active ? 2 : 1, active ? T.red : T.wash, 9);
  b.text(s, x, y, 16, active ? T.red : T.mid);
  c.restore();
}
export function note(b: InkBrush, text: string, x = 720, y = 641) {
  const w = Math.min(1020, Math.max(170, Array.from(text).length * 18 + 48));
  b.shape(
    [
      [x - w / 2, y - 21],
      [x + w / 2, y - 22],
      [x + w / 2 - 2, y + 20],
      [x - w / 2 + 3, y + 22],
    ],
    'rgba(242,239,229,.96)',
    9,
  );
  b.line(x - w / 2, y - 20, x - w / 2 + 1, y + 20, 4, T.red);
  b.text(text, x, y, 18, T.deep);
}
export function interpolatedLines(
  b: InkBrush,
  s: string,
  x: number,
  y: number,
  n: number,
  size: number,
  line = 1.55,
  color = T.deep,
) {
  const chars = Array.from(s);
  for (let i = 0; i < chars.length; i += n)
    b.text(
      chars.slice(i, i + n).join(''),
      x,
      y + Math.floor(i / n) * size * line,
      size,
      color,
      'left',
    );
}
