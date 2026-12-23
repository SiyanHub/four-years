import { InkBrush, wash } from './InkBrush';
import { hash2D, signedHash } from './SeededNoise';
import { T } from '../story/theme';
import { book, mountains, person } from './Scenery';
export function gamingDesk(b: InkBrush) {
  const c = b.c;
  b.shape(
    [
      [144, 172],
      [1083, 130],
      [1279, 206],
      [1294, 604],
      [117, 638],
    ],
    '#b3b4a9',
    11,
  );
  b.shape(
    [
      [154, 185],
      [1080, 146],
      [1102, 490],
      [138, 536],
    ],
    '#737871',
    10,
  );
  for (let i = 0; i < 36; i++)
    b.dry(142 + i * 28, 188 - i * 0.8, 145 + i * 27, 515 - i * 0.6, 15, 'rgba(45,48,44,.11)', i, 5);
  b.shape(
    [
      [174, 499],
      [1083, 445],
      [1341, 589],
      [272, 682],
      [119, 609],
    ],
    '#919688',
    11,
  );
  b.dry(172, 612, 1234, 539, 16, 'rgba(41,43,39,.40)', 21);
  b.shape(
    [
      [450, 224],
      [959, 209],
      [966, 475],
      [449, 494],
    ],
    '#202524',
    14,
  );
  b.shape(
    [
      [463, 236],
      [946, 224],
      [953, 461],
      [464, 480],
    ],
    '#3c4b54',
    6,
  );
  wash(c, 715, 349, 225, 115, 'rgba(76,107,138,.65)', 'rgba(76,107,138,0)');
  for (let i = 0; i < 11; i++)
    b.line(
      495,
      270 + i * 14,
      550 + hash2D(i, 2) * 274,
      268 + i * 14,
      1,
      'rgba(221,223,210,.23)',
      i,
    );
  b.shape(
    [
      [658, 483],
      [719, 480],
      [731, 517],
      [649, 522],
    ],
    T.mid,
    8,
  );
  b.dry(594, 529, 783, 519, 13, T.mid);
  b.shape(
    [
      [479, 535],
      [822, 514],
      [889, 555],
      [495, 585],
    ],
    '#494e48',
    67,
  );
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 17; i++) {
      const x = 500 + i * 18 + j * 3,
        y = 540 + j * 9 - i * 1.1;
      b.line(x, y, x + 10, y - 0.6, 3, '#a1a599', i + j);
    }
  b.curve([891, 554], [1004, 503], [1022, 535], 2, T.mid);
  b.dot(923, 552, 22, 10, '#4a504b', -0.26);
  b.rect(1033, 450, 55, 66, '#dad9ca', 8, T.wash);
  b.dot(1060, 451, 26, 6, '#565e52');
  for (let i = 0; i < 5; i++) book(b, 225 + i * 2, 571 - i * 11, 105, 10, i, i % 2 === 0);
}
export function library(b: InkBrush) {
  const c = b.c;
  mountains(b, 496, 196, '#d3d5ca', 44, 140);
  wash(c, 740, 380, 490, 270, 'rgba(238,236,223,.8)', 'rgba(238,236,223,0)');
  for (let i = 0; i < 28; i++) {
    const k = i / 28,
      x = 580 + k * 169 + Math.sin(i * 0.55) * (84 - k * 35),
      w = 399 - k * 276;
    book(b, x, 630 - i * 17, w, 13 + hash2D(i, 2) * 5, i, i % 3 === 0);
  }
  for (let j = 0; j < 2; j++) {
    const x = j ? 1132 : 240;
    for (let i = 0; i < 9; i++)
      book(b, x + signedHash(i, j) * 8, 610 - i * 17, 148 - i * 5, 15, i + 7, i % 2 === 0);
  }
  b.curve([944, 448], [976, 316], [1031, 334], 6, '#5c6259');
  b.shape(
    [
      [1008, 328],
      [1037, 316],
      [1059, 337],
      [1007, 348],
    ],
    '#555b52',
  );
  person(b, 440, 613, 72, 4, T.mid, 4);
}
export function workshop(b: InkBrush) {
  b.shape(
    [
      [138, 184],
      [1187, 140],
      [1281, 551],
      [157, 604],
    ],
    '#dad9cd',
    22,
  );
  b.shape(
    [
      [334, 199],
      [1020, 172],
      [1046, 453],
      [327, 483],
    ],
    '#787e72',
    2,
  );
  b.shape(
    [
      [342, 207],
      [1011, 184],
      [1036, 446],
      [334, 473],
    ],
    '#e4e4d8',
    9,
  );
  const p: [[number, number], [number, number]][] = [
    [
      [390, 368],
      [518, 282],
    ],
    [
      [518, 282],
      [662, 333],
    ],
    [
      [662, 333],
      [762, 238],
    ],
    [
      [762, 238],
      [944, 270],
    ],
  ];
  for (let i = 0; i < p.length; i++) {
    b.line(...p[i][0], ...p[i][1], 2.4, '#858b7e', i);
    b.dot(...p[i][1], 5, 5, i === 3 ? T.red : T.wash);
  }
  for (let i = 0; i < 8; i++) {
    const x = 400 + i * 68;
    b.dry(x, 408, x + 23, 404, 4, '#9a9f91', i, 4);
  }
  b.text('原 型 手 记', 471, 224, 15, T.wash);
  b.shape(
    [
      [142, 560],
      [1034, 484],
      [1318, 568],
      [437, 680],
      [127, 623],
    ],
    '#b0b0a1',
    15,
  );
  for (let i = 0; i < 16; i++) {
    const x = 370 + hash2D(i, 2) * 663,
      y = 555 + hash2D(i, 3) * 64;
    b.dry(x, y, x + 74, y - 8, 1, T.wash, i, 2);
  }
  for (let i = 0; i < 3; i++) {
    const x = 358 + i * 186,
      y = 555 + i * 6;
    b.shape(
      [
        [x, y],
        [x + 95, y - 11],
        [x + 128, y + 18],
        [x + 17, y + 35],
      ],
      '#e4e1d4',
      i,
    );
    b.line(x + 11, y + 12, x + 84, y + 4, 1.4, T.wash, i);
  }
  b.rect(1101, 459, 45, 64, '#d2d0bf', 4, T.wash);
  b.dot(1123, 459, 22, 5, T.mid);
}
export function storm(b: InkBrush) {
  mountains(b, 452, 215, '#babeb3', 28);
  for (let i = 0; i < 43; i++) {
    const x = hash2D(i, 11) * 1580,
      y = 115 + hash2D(i, 2) * 320;
    b.dry(x, y, x - 60 - hash2D(i, 3) * 160, y + 20, 7, 'rgba(63,69,61,.24)', i, 7);
  }
}
