import { InkBrush, wash } from './InkBrush';
import { hash2D, signedHash, fbm1D } from './SeededNoise';
import { T } from '../story/theme';
import type { Point } from '../core/types';
export function mountains(
  b: InkBrush,
  base: number,
  height: number,
  color: string,
  seed: number,
  from = -80,
  to = 1510,
) {
  const pts: Point[] = [];
  for (let x = from; x <= to; x += 8) {
    const q = fbm1D(x * 0.006, seed),
      slow = (1 + Math.sin(x * 0.006 + seed)) * 0.5;
    const edge = Math.min(1, (x - from) / 105, (to - x) / 83);
    pts.push([x, base - (q * 0.7 + slow * 0.3) * height * Math.max(0, edge)]);
  }
  b.shape([...pts, [to, base], [from, base]], color, seed, 1.8);
  for (let i = 2; i < pts.length - 3; i += 2) {
    const [x, y] = pts[i],
      r = hash2D(i, seed);
    if (r > 0.4)
      b.dry(x, y + 3, x - 12 - r * 24, y + 9 + r * 27, 4, 'rgba(243,240,232,.20)', seed + i, 4);
  }
}
export function pine(b: InkBrush, x: number, y: number, h: number, seed: number, col = T.mid) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.scale(h / 155, h / 155);
  const lean = signedHash(seed, 22) * 20;
  b.shape(
    [
      [-5, 3],
      [-1, -65],
      [lean - 3, -115],
      [lean, -151],
      [lean + 2, -100],
      [5, 2],
    ],
    col,
    seed,
  );
  for (let i = 0; i < 17; i++) {
    const t = i / 18,
      side = i % 2 ? 1 : -1,
      yy = -38 - i * 6.3,
      xx = lean * (1 - t * 0.8),
      span = (1 - t * 0.72) * (24 + hash2D(i, seed) * 34) * side;
    b.curve(
      [xx * 0.6, yy + 13],
      [xx + span * 0.5, yy + 8],
      [xx + span, yy - 7],
      3 * (1 - t * 0.5),
      col,
      seed + i,
    );
    for (let k = 0; k < 12; k++) {
      const f = k / 12,
        cx = xx + span * (0.2 + 0.84 * f),
        cy = yy + 6 - 12 * f;
      const rad = (1 - Math.abs(f - 0.64)) * (9 + hash2D(i, k, seed) * 9);
      for (let m = 0; m < 5; m++) {
        const a = 3.35 + hash2D(m, k + i, seed) * 2.6;
        b.line(
          cx,
          cy,
          cx + Math.cos(a) * rad,
          cy + Math.sin(a) * rad,
          1.2 + hash2D(i, m) * 1.3,
          col,
          i + k + m,
          0.6,
        );
      }
    }
  }
  c.restore();
}
export function willow(
  b: InkBrush,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  ink = T.mid,
) {
  b.curve(
    [x - w * 0.45, y - h * 0.12],
    [x + w * 0.1, y + h * 0.12],
    [x + w * 0.5, y - h * 0.04],
    6,
    ink,
    seed,
  );
  for (let i = 0; i < 28; i++) {
    const t = i / 27,
      xx = x + (t - 0.5) * w,
      yy = y + Math.sin(t * 3.14) * h * 0.03,
      len = h * (0.2 + 0.78 * hash2D(i, seed));
    b.curve([xx, yy], [xx + w * 0.05, yy + len * 0.65], [xx - w * 0.035, yy + len], 1.2, ink, i);
    for (let j = 0; j < 10; j++) {
      const f = (j + 1) / 11,
        px = xx + Math.sin(f * 3.8) * w * 0.02,
        py = yy + len * f,
        s = j % 2 ? 1 : -1;
      b.shape(
        [
          [px, py],
          [px + s * 6, py + 3],
          [px + s * 8, py + 12],
          [px + s, py + 7],
        ],
        ink,
        i * j,
        0.4,
      );
    }
  }
}
export function person(
  b: InkBrush,
  x: number,
  y: number,
  h: number,
  seed = 1,
  color = T.mid,
  walk = 0,
) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.scale(h / 65, h / 65);
  const lean = signedHash(seed, 4) * 2;
  b.dot(lean, -57, 5, 6, color, 0.1);
  b.shape(
    [
      [lean - 4, -51],
      [lean + 5, -51],
      [9, -37],
      [7, -26],
      [-8, -26],
      [-7, -40],
    ],
    color,
    seed,
  );
  b.line(-4, -28, -4 - walk, 0, 4.7, color);
  b.line(4, -28, 6 + walk, -1, 4.7, color);
  b.line(-5, -46, -10 - walk, -28, 3, color);
  b.line(5, -45, 11 + walk, -32, 3, color);
  c.restore();
}
export function book(
  b: InkBrush,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  pale = false,
) {
  const off = w * 0.12,
    d = h * 0.4;
  b.shape(
    [
      [x, y],
      [x + off, y - d],
      [x + w + off, y - d * 0.7],
      [x + w, y],
    ],
    pale ? '#c8c6bc' : '#525450',
    seed,
  );
  b.shape(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h * 0.9],
    ],
    pale ? '#dfdcd0' : '#b3b2a8',
    seed,
  );
  b.shape(
    [
      [x + w, y],
      [x + w + off, y - d * 0.7],
      [x + w + off, y + h - d * 0.7],
      [x + w, y + h],
    ],
    T.mid,
    seed,
  );
  b.dry(x + 4, y + h * 0.48, x + w - 2, y + h * 0.55, h * 0.45, 'rgba(55,56,53,.64)', seed, 5);
  b.line(x - 2, y + h, x + w, y + h, 2, T.deep, seed);
  b.line(x, y, x + w, y, 2.5, T.mid, seed);
}
export function letter(b: InkBrush, x: number, y: number, s = 1, reverse = false) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.rotate(-0.105);
  c.scale(s, s);
  b.shape(
    [
      [-187, -94],
      [173, -89],
      [194, 92],
      [-176, 105],
    ],
    'rgba(33,35,33,.19)',
    3,
  );
  b.shape(
    [
      [-190, -104],
      [174, -102],
      [185, 88],
      [-178, 98],
    ],
    '#e9e5d8',
    7,
    1.1,
  );
  b.path(
    [
      [-177, -91],
      [161, -91],
      [171, 77],
      [-166, 84],
      [-177, -91],
    ],
    1.6,
    '#b77b6b',
    9,
  );
  if (reverse) {
    b.text('十八岁，写给四年后的我', 0, -47, 20, T.mid);
    b.line(-118, -23, 119, -23, 1, T.wash);
    b.text('留 一 方 印  ·  寄 给 未 来', 0, 13, 13, T.wash);
  } else {
    b.text('录取通知书', -21, -36, 31, T.deep, 'center', 650);
    b.text('通　　知　　书', -20, -68, 10, T.wash);
    for (let i = 0; i < 4; i++)
      b.dry(-136, -5 + i * 13, i % 2 ? 20 : 65, -5 + i * 13, 1.4, '#8b8980', i, 3);
    b.stamp('新生报到', 115, 47, 53, 0.06);
    b.shape(
      [
        [-160, 68],
        [-107, 37],
        [-49, 40],
        [-15, 68],
        [-80, 57],
      ],
      'rgba(110,113,117,.19)',
    );
  }
  c.restore();
}
export function campusSky(b: InkBrush) {
  const c = b.c;
  wash(c, 1080, 240, 530, 211, 'rgba(216,211,195,.66)', 'rgba(216,211,195,0)');
  mountains(b, 361, 128, '#dbdbd2', 42, 330);
  mountains(b, 407, 132, '#c6cac1', 32, 260);
  for (let i = 0; i < 7; i++) {
    const x = 450 + i * 125,
      y = 345 + signedHash(i, 5) * 14;
    b.rect(x, y, 110, 60, '#afb3ab', i);
    b.shape(
      [
        [x - 6, y],
        [x + 52, y - 13],
        [x + 118, y - 1],
      ],
      '#969e98',
      i,
    );
    for (let j = 0; j < 8; j++)
      b.line(x + j * 13 + 4, y + 8, x + j * 13 + 4, y + 38, 3, '#d0d0c6', j);
  }
  for (let i = 0; i < 28; i++) {
    const x = 500 + hash2D(i, 2) * 970;
    pine(b, x, 440, 34 + hash2D(i, 9) * 60, i, '#9ea59d');
  }
}
export function gate(b: InkBrush) {
  const c = b.c;
  c.save();
  c.translate(985, 405);
  b.shape(
    [
      [-380, 42],
      [-197, -13],
      [-155, -10],
      [-140, 59],
      [-385, 100],
    ],
    '#a5a79b',
    32,
  );
  b.shape(
    [
      [145, -7],
      [457, 22],
      [470, 82],
      [143, 51],
    ],
    '#a6a89e',
    5,
  );
  for (let i = 0; i < 19; i++) {
    const x = -383 + i * 12;
    b.line(x, 41 - i * 2.8, x, 83 - i * 2, 3, '#656b65', i);
  }
  for (let i = 0; i < 29; i++)
    b.line(146 + i * 11, -4 + i * 0.95, 146 + i * 11, 52 + i, 4, '#696c64', i);
  for (const side of [-1, 1]) {
    const x = side * 142;
    b.shape(
      [
        [x - 18, -101],
        [x + 18, -101],
        [x + 21, 59],
        [x - 20, 59],
      ],
      '#626760',
      8,
    );
    b.shape(
      [
        [x - 15, -105],
        [x + 6, -105],
        [x + 6, 60],
        [x - 15, 60],
      ],
      '#c9c9be',
      9,
    );
    b.rect(x - 23, 48, 48, 11, '#777b71');
    b.rect(x - 27, 58, 56, 9, '#4d534d');
    for (let i = 0; i < 8; i++) b.line(x - 16, -80 + i * 16, x + 9, -80 + i * 16, 1, '#96998d', i);
    b.line(x - 13, -90, x - 12, 46, 2, '#f0ede2', 3);
    b.rect(x - 21, -113, 44, 19, '#474d47', 7);
  }
  const roof: Point[] = [
    [-208, -155],
    [-184, -146],
    [-137, -146],
    [-72, -167],
    [-14, -193],
    [0, -204],
    [13, -190],
    [98, -156],
    [166, -145],
    [205, -151],
    [191, -135],
    [148, -123],
    [142, -112],
    [-146, -112],
    [-158, -124],
    [-191, -134],
  ];
  b.shape(roof, '#444c46', 39, 2);
  b.path(roof.slice(0, 10), 3.7, '#252e29', 7);
  for (let i = -165; i < 178; i += 7) {
    const peak = -181 + Math.abs(i) * 0.2;
    b.line(i * 0.72, peak, i, -133 + Math.abs(i) * 0.026, 1.5, '#adb2a7', i);
  }
  b.dry(-186, -133, 184, -132, 12, '#292f2b', 18, 30);
  b.rect(-140, -119, 280, 22, '#6a7066', 4);
  for (let i = -133; i < 135; i += 14)
    b.shape(
      [
        [i, -113],
        [i + 9, -112],
        [i + 7, -100],
        [i + 2, -96],
      ],
      '#434940',
      i,
    );
  b.rect(-64, -133, 128, 33, '#3e443d', 66, '#c4bcaa');
  b.text('大　学', 0, -116, 20, '#e4dfce', 'center', 650);
  b.shape(
    [
      [-94, -86],
      [-77, -86],
      [-78, 49],
      [-94, 56],
    ],
    '#424940',
  );
  b.shape(
    [
      [80, -87],
      [94, -86],
      [96, 55],
      [79, 49],
    ],
    '#424940',
  );
  for (let i = 0; i < 7; i++) {
    const yy = 54 + i * 5.8;
    b.shape(
      [
        [-128 - i * 6, yy],
        [116 + i * 6, yy - 1],
        [130 + i * 6, yy + 4],
        [-139 - i * 6, yy + 6],
      ],
      i % 2 ? '#999c91' : '#c6c6b9',
      i,
    );
  }
  person(b, -57, 59, 44, 2, '#49524a', 2);
  person(b, -36, 57, 36, 3, '#747a70', 0.5);
  c.restore();
  for (let i = 0; i < 130; i++) {
    const x = 510 + hash2D(i, 1) * 950,
      y = 490 + hash2D(i, 2) * 227,
      w = 4 + hash2D(i, 3) * 80;
    b.line(x, y, x + w, y - 1, 1 + hash2D(i, 9) * 2, 'rgba(72,82,73,.21)', i);
  }
  b.dry(880, 492, 559, 667, 23, 'rgba(85,91,80,.36)', 9, 35);
  b.dry(1149, 489, 1236, 637, 36, 'rgba(85,91,80,.3)', 5, 36);
}
export function marginPines(b: InkBrush) {
  pine(b, 1350, 512, 265, 9, '#515c52');
  pine(b, 1410, 555, 345, 7, '#434d45');
  willow(b, 1345, 0, 310, 130, 34, '#575e54');
  for (let i = 0; i < 15; i++) {
    const x = 1165 + hash2D(i, 5) * 300,
      y = 550 + hash2D(i, 8) * 86;
    b.dry(x, y, x + hash2D(i, 11) * 60 - 30, y - 18 - hash2D(i, 10) * 43, 7, '#747b6e', i, 5);
  }
}
