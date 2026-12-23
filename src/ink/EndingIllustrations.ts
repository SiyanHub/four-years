import type { EndingId, Point } from '../core/types';
import { InkBrush, wash } from './InkBrush';
import { T } from '../story/theme';
import { hash2D, signedHash } from './SeededNoise';
import { book, mountains, pine, person } from './Scenery';
import { AssetManifest, layer } from '../engine/AssetManifest';
import { endings } from '../story/endings';
const X = 561,
  Y = 149,
  SW = 770,
  SH = 462;
type Part = 'sky' | 'land' | 'hero' | 'front' | 'air';
function pages(b: InkBrush, n: number, x: number, y: number, lean: number) {
  for (let i = 0; i < n; i++) {
    const w = 285 - i * 6.3;
    book(
      b,
      x - w / 2 + Math.sin(i * 0.67) * 13 + i * lean,
      y - i * 10.5,
      w,
      9,
      i + 15,
      i % 3 !== 0,
    );
  }
}
function door(b: InkBrush, x: number, y: number, w: number, h: number) {
  b.shape(
    [
      [x - w * 0.55, y],
      [x - w * 0.55, y - h],
      [x + w * 0.47, y - h * 1.025],
      [x + w * 0.5, y],
    ],
    T.mid,
    15,
  );
  b.shape(
    [
      [x - w * 0.44, y],
      [x - w * 0.44, y - h * 0.9],
      [x + w * 0.35, y - h * 0.93],
      [x + w * 0.35, y],
    ],
    '#e9c387',
    18,
  );
  b.shape(
    [
      [x - w * 0.45, y],
      [x - w * 0.45, y - h * 0.9],
      [x + w * 0.12, y - h * 1.0],
      [x + w * 0.11, y - h * 0.05],
    ],
    '#55584f',
    33,
  );
  b.dot(x + w * 0.01, y - h * 0.44, 2, 2, T.paper);
}
function city(b: InkBrush, base: number, seed: number, h: number) {
  for (let i = 0; i < 22; i++) {
    const x = i * 38 + signedHash(i, seed) * 9,
      w = 21 + hash2D(i, 3, seed) * 36,
      hh = (0.21 + hash2D(i, 4, seed) * 0.79) * h;
    b.shape(
      [
        [x, base],
        [x, base - hh],
        [x + w, base - hh - 5],
        [x + w, base],
      ],
      i % 3 ? '#8e9589' : '#686f64',
      i,
    );
    for (let q = 1; q < 4; q++)
      for (let j = 1; j < hh / 20; j++) {
        if (hash2D(q + i, j, seed) > 0.44)
          b.line(
            x + (q * w) / 5,
            base - j * 18,
            x + (q * w) / 5,
            base - j * 18 - 6,
            2,
            '#c0c3b5',
            j,
          );
      }
  }
}
function flask(b: InkBrush, x: number, y: number, s: number) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const p: Point[] = [
    [-10, -100],
    [10, -100],
    [9, -64],
    [39, -12],
    [34, -4],
    [-34, -3],
    [-39, -12],
    [-9, -63],
    [-10, -100],
  ];
  b.shape(p, 'rgba(181,187,175,.54)', 5);
  b.path(p, 2.4, '#4a5148');
  b.shape(
    [
      [-27, -27],
      [28, -29],
      [37, -12],
      [32, -7],
      [-32, -7],
      [-36, -13],
    ],
    '#8b998e',
  );
  b.line(-22, -21, -4, -54, 2, T.paper);
  c.restore();
}
function boat(b: InkBrush, x: number, y: number, t: number) {
  const c = b.c;
  c.save();
  c.translate(x, y + Math.sin(t * 1.4) * 5);
  c.rotate(-0.03 + Math.sin(t * 1.1) * 0.022);
  b.shape(
    [
      [-117, -9],
      [-33, -24],
      [66, -22],
      [125, -35],
      [76, 13],
      [-65, 18],
    ],
    '#565e53',
    13,
  );
  b.shape(
    [
      [-117, -9],
      [-24, 1],
      [66, -22],
      [11, 14],
      [-65, 18],
    ],
    '#b5b6a9',
    72,
  );
  b.shape(
    [
      [-65, 18],
      [-27, -1],
      [5, 11],
    ],
    '#dddacc',
  );
  b.line(-13, -7, -12, -118, 3, T.mid);
  b.shape(
    [
      [-17, -109],
      [-86, -27],
      [-18, -40],
    ],
    T.red,
    17,
    1.9,
  );
  b.shape(
    [
      [-7, -89],
      [43, -40],
      [-7, -47],
    ],
    '#dedbce',
    25,
  );
  b.line(-13, -110, 65, -19, 1, T.mid);
  c.restore();
}
function train(b: InkBrush, x: number, y: number, s: number) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (let i = 0; i < 3; i++) {
    const xx = i * 50;
    b.rect(xx, -16, 48, 15, T.deep, i);
    for (let j = 0; j < 5; j++) b.rect(xx + j * 8 + 3, -13, 5, 6, '#dcdacc', i + j);
    b.dot(xx + 8, 0, 4, 4, T.deep);
    b.dot(xx + 37, 0, 4, 4, T.deep);
  }
  c.restore();
}
function headphones(b: InkBrush, x: number, y: number, k: number) {
  const c = b.c;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  b.curve([-81, 27], [-94, -120], [7, -113], 9, T.deep);
  b.curve([7, -113], [86, -112], [83, 19], 10, T.deep);
  b.curve([-74, 9], [-72, -96], [3, -99], 3, T.wash);
  b.dot(-76, 27, 16, 31, T.mid, 0.21);
  b.dot(-63, 29, 9, 27, '#8e9389', 0.21);
  b.dot(76, 22, 18, 31, T.mid, -0.17);
  b.dot(64, 25, 9, 26, '#8f958a', -0.17);
  c.restore();
}
function shop(b: InkBrush) {
  b.shape(
    [
      [304, 153],
      [701, 125],
      [730, 373],
      [310, 395],
    ],
    '#414840',
    52,
  );
  b.shape(
    [
      [333, 178],
      [681, 157],
      [693, 307],
      [340, 324],
    ],
    '#cfad73',
    16,
  );
  wash(b.c, 512, 251, 141, 71, 'rgba(251,223,161,.76)', 'rgba(251,223,161,0)');
  for (let j = 0; j < 3; j++)
    b.line(347 + j * 106, 181 - j * 7, 352 + j * 107, 320 - j * 5, 6, T.mid, j);
  b.rect(488, 197, 40, 26, '#e7dfc7', 33);
  b.text('面', 508, 208, 18, T.mid);
  b.shape(
    [
      [281, 153],
      [694, 120],
      [735, 146],
      [319, 180],
    ],
    '#6e7365',
    15,
  );
  for (let i = 0; i < 28; i++)
    b.line(296 + i * 14, 151 - i, 322 + i * 14, 172 - i, 2, '#c0c0ab', i);
  b.shape(
    [
      [324, 323],
      [697, 301],
      [706, 316],
      [325, 340],
    ],
    '#d1c6ad',
    9,
  );
  b.dry(325, 342, 700, 319, 13, T.mid, 12);
  b.text('小　面', 416, 197, 19, '#503f30');
  b.shape(
    [
      [434, 295],
      [498, 291],
      [487, 309],
      [452, 311],
    ],
    '#ddd8c6',
    14,
  );
  b.dot(465, 294, 33, 5, '#7b6550');
  b.line(485, 294, 497, 264, 2, T.deep);
  b.line(488, 293, 502, 268, 2, T.deep);
}
export function platePart(b: InkBrush, id: EndingId, part: Part) {
  const n = Number(id.slice(1)),
    c = b.c;
  if (part === 'sky') {
    wash(c, 454, 193, 460, 270, 'rgba(235,231,216,.75)', 'rgba(243,240,232,0)');
    if ([1, 2, 5, 6, 10, 11].includes(n)) {
      mountains(b, 277, 112, '#d2d4c7', n + 40, -20, 820);
      mountains(b, 305, 91, '#b9c0b2', n + 110, 128, 830);
    }
    if (n === 3) {
      b.shape(
        [
          [54, 40],
          [762, 26],
          [777, 290],
          [54, 298],
        ],
        '#424943',
        3,
      );
      for (let i = 0; i < 91; i++)
        b.dot(69 + hash2D(i, 3) * 675, 46 + hash2D(i, 6) * 218, 0.6 + hash2D(i, 5), 0.9, '#d4d5c6');
    }
    if ([4, 5, 12].includes(n)) city(b, 294, n, 128);
    if (n === 8 || n === 9)
      b.shape(
        [
          [74, 68],
          [726, 53],
          [758, 363],
          [63, 377],
        ],
        n === 8 ? '#8b9186' : '#545b53',
        n,
      );
    if (n === 7) {
      b.shape(
        [
          [16, 26],
          [794, 33],
          [788, 450],
          [11, 454],
        ],
        '#393f39',
        7,
      );
      for (let i = 0; i < 26; i++)
        b.dry(36 + hash2D(i, 2) * 660, 393, 146 + hash2D(i, 7) * 650, 58, 17, '#61675c', i, 11);
    }
    return;
  }
  if (part === 'land') {
    switch (id) {
      case 'E01':
        pages(b, 18, 307, 355, -0.8);
        pine(b, 88, 353, 148, 17, '#71796b');
        break;
      case 'E02':
        pages(b, 27, 412, 385, -1.5);
        b.path(
          [
            [306, 394],
            [468, 338],
            [337, 325],
            [439, 286],
            [355, 268],
            [430, 231],
          ],
          3,
          T.red,
          18,
        );
        break;
      case 'E03':
        b.shape(
          [
            [46, 306],
            [724, 261],
            [786, 304],
            [88, 355],
          ],
          '#777e70',
        );
        b.shape(
          [
            [88, 355],
            [785, 304],
            [779, 358],
            [87, 408],
          ],
          '#4d544a',
        );
        b.line(74, 296, 71, 53, 4, T.mid);
        b.line(425, 278, 419, 40, 7, T.mid);
        break;
      case 'E04':
        city(b, 336, 23, 246);
        b.shape(
          [
            [0, 302],
            [790, 238],
            [807, 253],
            [0, 322],
          ],
          '#50584e',
          8,
        );
        for (let i = 0; i < 7; i++)
          b.line(76 + i * 108, 311 - i * 8, 91 + i * 108, 395, 8, '#747c6f', i);
        break;
      case 'E05':
        b.shape(
          [
            [43, 79],
            [434, 93],
            [429, 329],
            [39, 341],
          ],
          '#767e70',
        );
        b.shape(
          [
            [53, 89],
            [424, 102],
            [420, 319],
            [52, 331],
          ],
          '#e6e4d6',
        );
        for (let i = 0; i < 8; i++) {
          const x = 72 + i * 41;
          b.dry(
            x,
            150 + signedHash(i, 4) * 23,
            x + 38,
            145 + signedHash(i, 5) * 28,
            5,
            '#727a6b',
            i,
            7,
          );
        }
        b.text('下一版原型', 185, 193, 19, T.mid);
        break;
      case 'E06':
        for (let i = 0; i < 67; i++) {
          const y = 305 + hash2D(i, 1) * 125,
            x = hash2D(i, 3) * 809;
          b.dry(x, y, x + 16 + hash2D(i, 5) * 81, y - 2, 4, '#8d9888', i, 4);
        }
        b.dot(619, 228, 39, 38, '#d8ad66');
        break;
      case 'E07':
        b.shape(
          [
            [32, 433],
            [390, 190],
            [747, 49],
            [539, 216],
            [762, 98],
            [325, 371],
            [155, 449],
          ],
          '#c5a269',
          31,
          4,
        );
        b.dry(80, 424, 740, 64, 33, T.red, 9, 30);
        b.dry(129, 423, 740, 69, 10, '#f3dfaa', 19, 20);
        break;
      case 'E08':
        b.shape(
          [
            [369, 81],
            [678, 64],
            [685, 254],
            [370, 285],
          ],
          '#dfd5b7',
        );
        for (let i = 0; i < 11; i++) {
          const y = 83 + i * 14;
          b.shape(
            [
              [371, y],
              [676, y - 16],
              [677, y - 10],
              [371, y + 7],
            ],
            '#717769',
            i,
          );
        }
        b.shape(
          [
            [92, 328],
            [631, 284],
            [735, 323],
            [139, 377],
          ],
          '#4d554b',
          10,
        );
        break;
      case 'E09':
        b.line(296, 341, 301, 110, 10, T.mid);
        b.line(293, 137, 511, 118, 9, T.mid);
        b.rect(484, 90, 37, 84, '#333b34', 9, T.wash);
        for (let i = 0; i < 7; i++) b.line(489, 100 + i * 7, 516, 100 + i * 7, 1.4, '#8a9182', i);
        break;
      case 'E10':
        b.dot(644, 199, 23, 23, T.red);
        b.path(
          [
            [69, 431],
            [211, 347],
            [386, 290],
            [530, 262],
            [642, 235],
          ],
          5,
          '#667061',
        );
        b.path(
          [
            [225, 431],
            [283, 349],
            [413, 291],
            [544, 261],
            [645, 235],
          ],
          4,
          T.mid,
        );
        for (let i = 0; i < 20; i++) {
          const u = i / 20,
            y = 430 - u * 165;
          b.line(54 + u * 476, y, 242 + u * 298, y - 9, 2.5, '#818a7b', i);
        }
        break;
      case 'E11':
        b.shape(
          [
            [262, 421],
            [375, 275],
            [395, 274],
            [619, 430],
          ],
          '#d3d4c5',
          5,
        );
        for (let i = 0; i < 8; i++) {
          const y = 306 + i * 13;
          pine(b, 317 - i * 34, y, 62 + i * 15, i, '#848d7d');
          pine(b, 451 + i * 36, y, 65 + i * 16, i + 7, '#717a6d');
        }
        break;
      case 'E12':
        b.shape(
          [
            [53, 59],
            [291, 95],
            [312, 354],
            [43, 419],
          ],
          '#8d9588',
          7,
        );
        for (let i = 0; i < 20; i++) {
          const x = 91 + hash2D(i, 3) * 614,
            y = 353 + hash2D(i, 7) * 64;
          b.dry(x, y, x + 55, y - 4, 5, i % 3 ? '#9da492' : '#caa66d', i, 7);
        }
        break;
    }
    return;
  }
  if (part === 'hero') {
    switch (id) {
      case 'E01':
        door(b, 310, 172, 50, 62);
        person(b, 255, 214, 38, 2, T.mid, 3);
        break;
      case 'E02':
        b.rect(319, 183, 83, 59, T.mid, 11);
        b.rect(326, 188, 69, 46, '#c3a572');
        b.line(352, 219, 351, 201, 3, T.deep);
        b.shape(
          [
            [340, 204],
            [348, 194],
            [356, 194],
            [364, 204],
          ],
          T.mid,
        );
        break;
      case 'E03':
        flask(b, 438, 279, 0.93);
        flask(b, 517, 276, 0.64);
        b.line(302, 298, 299, 143, 5, T.deep);
        b.line(299, 155, 403, 151, 3, T.mid);
        b.line(396, 151, 396, 217, 3, T.mid);
        b.shape(
          [
            [433, 198],
            [491, 64],
            [532, 49],
            [448, 208],
          ],
          'rgba(223,154,62,.22)',
          10,
        );
        break;
      case 'E04':
        b.dry(93, 298, 723, 245, 4, T.deep, 9);
        break;
      case 'E05':
        door(b, 555, 336, 105, 179);
        b.rect(145, 211, 45, 38, '#cdbf9e', 13);
        b.path(
          [
            [182, 262],
            [235, 244],
            [264, 261],
            [319, 221],
            [352, 227],
          ],
          2,
          T.red,
          12,
        );
        break;
      case 'E06':
        break;
      case 'E07':
        person(b, 497, 239, 88, 7, T.deep, 13);
        b.dry(437, 241, 484, 223, 11, T.red, 7);
        break;
      case 'E08':
        b.shape(
          [
            [149, 167],
            [357, 158],
            [355, 285],
            [146, 296],
          ],
          '#343a35',
          3,
        );
        b.shape(
          [
            [161, 180],
            [342, 172],
            [342, 271],
            [159, 282],
          ],
          '#565d54',
          7,
        );
        b.rect(225, 288, 36, 24, '#484e46', 4);
        headphones(b, 449, 295, 0.32);
        break;
      case 'E09':
        headphones(b, 412, 215, 0.84);
        b.dot(603, 300, 56, 43, '#3b423c');
        b.dot(604, 297, 41, 33, '#7b8476');
        b.dot(604, 297, 27, 22, '#363d36');
        break;
      case 'E10':
        person(b, 304, 363, 72, 5, T.deep);
        b.shape(
          [
            [287, 308],
            [296, 305],
            [299, 329],
            [285, 333],
          ],
          '#5f695d',
          6,
        );
        break;
      case 'E11':
        b.dry(382, 348, 568, 344, 11, '#565f53', 8);
        b.dry(392, 323, 568, 320, 10, '#626b5e', 9);
        b.line(409, 347, 404, 387, 6, T.mid);
        b.line(552, 345, 560, 386, 6, T.mid);
        b.dot(486, 287, 11, 13, T.mid);
        b.shape(
          [
            [475, 301],
            [491, 301],
            [504, 339],
            [514, 345],
            [476, 345],
          ],
          T.mid,
        );
        b.path(
          [
            [480, 344],
            [462, 348],
            [450, 380],
          ],
          7,
          T.mid,
        );
        b.path(
          [
            [492, 343],
            [478, 354],
            [473, 382],
          ],
          6,
          T.mid,
        );
        b.shape(
          [
            [455, 317],
            [475, 321],
            [492, 314],
            [489, 324],
            [475, 330],
            [456, 326],
          ],
          T.paper,
          7,
        );
        break;
      case 'E12':
        shop(b);
        break;
    }
    return;
  }
  if (part === 'front') {
    for (let i = 0; i < 22; i++) {
      const x = 45 + hash2D(i, n) * 690,
        y = 385 + hash2D(i, n, 5) * 46;
      b.dry(x, y, x + 13 + hash2D(i, 5) * 54, y - 3, 2.7, 'rgba(90,95,83,.24)', i, 3);
    }
  }
  if (part === 'air') {
    for (let i = 0; i < 12; i++)
      b.splatter(70 + hash2D(i, 11) * 670, 348 + hash2D(i, n) * 72, 6, i, 'rgba(99,103,90,.18)', 4);
  }
}
export function livePlate(b: InkBrush, id: EndingId, t: number) {
  const c = b.c;
  switch (id) {
    case 'E01': {
      wash(
        c,
        310,
        157,
        40,
        37,
        'rgba(223,154,62,' + (0.13 + 0.07 * Math.sin(t * 1.4)) + ')',
        'rgba(223,154,62,0)',
      );
      const x = 755 - ((t * 22) % 448),
        y = 100 + Math.sin(t * 0.4) * 17,
        flap = Math.sin(t * 2.8) * 12;
      b.shape(
        [
          [x - 12, y],
          [x - 3, y - 3],
          [x + 4, y - 3],
          [x + 10, y - 1],
          [x + 5, y + 3],
          [x - 5, y + 4],
        ],
        '#e7e7dc',
        9,
      );
      b.path(
        [
          [x + 4, y],
          [x + 11, y - 3],
          [x + 12, y - 8],
          [x + 18, y - 8],
        ],
        1.8,
        T.mid,
      );
      b.line(x + 16, y - 8, x + 23, y - 7, 1.4, T.deep);
      b.line(x - 9, y + 1, x - 22, y + 7, 1, T.mid);
      b.curve([x - 29, y - 7 - flap], [x - 12, y - 10], [x, y + 1], 3.9, T.wash);
      b.curve([x, y + 1], [x + 12, y - 10], [x + 27, y - 9 + flap], 3.4, T.wash);
      b.line(x, y, x + 15, y + 1, 2, T.mid);
      break;
    }
    case 'E02': {
      const x = 350 + Math.sin(t * 3) * 18,
        y = 207 + Math.cos(t * 2.7) * 10;
      b.dot(x, y, 3, 1.6, T.deep);
      const z = (t * 22) % 155;
      b.rect(410 + Math.sin(t) * 8, 150 + z, 6, 9, '#c1c2b4', 3);
      break;
    }
    case 'E03':
      for (let i = 0; i < 7; i++)
        b.dot(108 + i * 91, 78 + hash2D(i, 5) * 62, 1 + Math.sin(t + i) * 0.6, 1, T.paper);
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.19 + i / 4) % 1;
        b.dot(438 + Math.sin(u * 7 + i) * 5, 268 - u * 23, 1 + u, 1.6, T.paper);
      }
      break;
    case 'E04': {
      const x = 30 + ((t * 29) % 610);
      train(b, x, 300 - x * 0.085, 0.72);
      for (let i = 0; i < 5; i++)
        b.dot(x - i * 5, 284 - x * 0.085 - i, 3 + i, 2 + i * 0.6, 'rgba(240,239,228,.39)');
      for (let j = 0; j < 5; j++)
        b.dot(
          333 + j * 69,
          223 - j * 8,
          2,
          3,
          'rgba(223,154,62,' + (0.37 + 0.24 * Math.sin(t + j)) + ')',
        );
      break;
    }
    case 'E05': {
      const y = Math.sin(t * 6) * 6;
      b.shape(
        [
          [615, 336],
          [622, 323],
          [625, 330],
          [633, 308 + y],
          [642, 334],
          [639, 344],
          [618, 344],
        ],
        T.amber,
        6,
      );
      b.rect(148, 212, 34, 19 + Math.sin(t * 2) * 3, '#cfbda0', 9);
      break;
    }
    case 'E06':
      boat(b, 411, 337, t);
      for (let i = 0; i < 6; i++) {
        const xx = 350 + Math.sin(b.tick / 7 + i) * 14;
        b.line(xx + i * 18, 358 + i * 3, xx + i * 18 + 54, 357 + i * 3, 1.7, '#8d9687', i);
      }
      break;
    case 'E07':
      for (let i = 0; i < 21; i++) {
        const u = (t * 0.47 + hash2D(i, 6)) % 1,
          x = 110 + i * 28;
        b.dot(
          x + u * 23,
          423 - (x - 75) * 0.52 - u * 38,
          2 * (1 - u) + 0.2,
          1.2,
          i % 3 ? T.red : T.amber,
        );
      }
      b.dry(56 + Math.sin(t * 0.3) * 5, 337, 221, 230, 9, '#4d524a', 9);
      break;
    case 'E08': {
      b.shape(
        [
          [394, 115],
          [645, 93],
          [386, 328],
          [175, 350],
        ],
        'rgba(223,154,62,.135)',
        7,
      );
      for (let i = 0; i < 24; i++) {
        const x = 275 + hash2D(i, 3) * 209 + Math.sin(t * 0.25 + i) * 12,
          y = 190 + hash2D(i, 11) * 124 + Math.cos(t * 0.38 + i) * 8;
        b.dot(x, y, 1.3, 1.5, '#dfd6b9');
      }
      break;
    }
    case 'E09':
      for (let i = 0; i < 3; i++) {
        const x = 217 + i * 183,
          off = Math.sin(t * 0.27 + i) * 55;
        b.shape(
          [
            [x, 65],
            [x + 21, 66],
            [x + off + 114, 328],
            [x + off - 32, 331],
          ],
          'rgba(223,154,62,.12)',
          i,
        );
      }
      b.curve([474, 233], [498 + Math.sin(t) * 5, 335], [445, 361], 2, T.deep);
      break;
    case 'E10':
      wash(
        c,
        457 + Math.sin(t * 0.17) * 51,
        231,
        205,
        31,
        'rgba(242,240,230,.65)',
        'rgba(242,240,230,0)',
      );
      b.shape(
        [
          [308, 310],
          [334, 313 + Math.sin(t * 2) * 3],
          [343, 306 + Math.sin(t * 2) * 4],
          [311, 304],
        ],
        T.red,
      );
      break;
    case 'E11':
      for (let i = 0; i < 8; i++) {
        const u = (t / 6 + i * 0.126) % 1,
          x = 153 + i * 72 + Math.sin(u * 7 + i) * 15,
          y = 148 + u * 248;
        c.save();
        c.translate(x, y);
        c.rotate(u * 7 + i);
        b.shape(
          [
            [-6, 0],
            [-1, -3],
            [7, 1],
            [-1, 3],
          ],
          '#7b806d',
          i,
        );
        c.restore();
      }
      break;
    case 'E12':
      for (let i = 0; i < 35; i++) {
        const x = (i * 97 - t * 38) % 820,
          y = (i * 57 + t * 145) % 406;
        b.line(x, y, x - 5, y + 13, 1, 'rgba(66,73,65,.38)', i);
      }
      for (let i = 0; i < 3; i++) {
        const x = 456 + i * 11;
        b.curve(
          [x, 289],
          [x + Math.sin(t * 1.4 + i) * 9, 271],
          [x + Math.cos(t + i) * 6, 250 - i * 5],
          2.4,
          'rgba(245,241,222,.91)',
          i,
        );
      }
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.7 + i * 0.23) % 1;
        c.save();
        c.globalAlpha = (1 - u) * 0.55;
        c.beginPath();
        c.ellipse(240 + i * 92, 370 + (i % 2) * 14, 3 + 13 * u, 1 + 3 * u, 0, 0, 6.28);
        c.strokeStyle = T.wash;
        c.stroke();
        c.restore();
      }
      break;
  }
}
function spread(b: InkBrush, fn: () => void) {
  const c = b.c;
  c.save();
  c.translate(X, Y);
  c.scale(SW / 800, SH / 480);
  c.beginPath();
  c.rect(0, 0, 800, 480);
  c.clip();
  fn();
  c.restore();
}
export function endingMotion(b: InkBrush, id: EndingId, t: number) {
  spread(b, () => livePlate(b, id, t));
}
export function addEndingArt(m: AssetManifest) {
  for (const e of endings) {
    const key = 'endings/' + e.id.toLowerCase();
    const make = (part: Part) => (b: InkBrush) => spread(b, () => platePart(b, e.id, part));
    m.define(e.id, [
      layer(key + '_sky', 'far-bg', make('sky')),
      layer(key + '_land', 'mid', make('land')),
      layer(key, 'hero', make('hero'), { baseX: X, baseY: Y, width: SW, height: SH }),
      layer(key + '_front', 'fg-silhouette', make('front')),
      layer(key + '_air', 'fx-mask', make('air')),
    ]);
  }
}
export function exportPlate(b: InkBrush, id: EndingId, m: AssetManifest, t = 2.5) {
  platePart(b, id, 'sky');
  platePart(b, id, 'land');
  const art = m.slots.get('endings/' + id.toLowerCase())?.image;
  if (art) {
    b.c.save();
    b.c.globalCompositeOperation = 'multiply';
    b.c.drawImage(art, 0, 0, 800, 480);
    b.c.restore();
  } else platePart(b, id, 'hero');
  platePart(b, id, 'front');
  platePart(b, id, 'air');
  livePlate(b, id, t);
}
