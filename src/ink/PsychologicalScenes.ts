import { InkBrush, wash } from './InkBrush';
import type { GameApp } from '../core/GameApp';
import type { Gesture } from '../core/InputManager';
import { knife } from '../core/types';
import { T } from '../story/theme';
import { relatives } from '../story/copywriting';
import { hash2D } from './SeededNoise';
import { interpolatedLines, paperLabel } from './ScenePaper';
export function insetPaper(b: InkBrush, color = 'rgba(241,238,228,.95)') {
  b.shape(
    [
      [72, 114],
      [1361, 108],
      [1366, 690],
      [75, 696],
    ],
    color,
    64,
    1.6,
  );
}
export class ExamGhost {
  crossed = false;
  private sound = false;
  constructor(private g: GameApp) {}
  eligible() {
    const s = this.g.state;
    return s.stats.fatigue >= 45 || s.currentTrack === 'ACADEMIC';
  }
  input(e: Gesture) {
    if (
      e.kind === 'down' &&
      this.eligible() &&
      Math.abs(e.x - 337) < 99 &&
      Math.abs(e.y - 538) < 37 &&
      !this.crossed
    ) {
      this.crossed = true;
      knife(this.g.state, 'redpen');
      this.g.audio.sfx('redPenCross');
      return true;
    }
    return false;
  }
  draw(b: InkBrush, t: number, forced = false) {
    if (this.eligible() || forced) {
      if (!this.sound) {
        this.sound = true;
        this.g.audio.sfx('chalkScratch');
        knife(this.g.state, 'redpen');
      }
      const q = ['距离高考还有 30 天', '距离四六级', '距离考研', '距离秋招', '距离 35 岁'];
      b.text(q[Math.floor(t / 2.3) % 5], 1112, 151, 17, '#888b83');
      paperLabel(b, '我好想休息一年', 337, 538, 170);
      if (this.crossed) {
        b.dry(256, 515, 405, 555, 7, T.red, 5);
        b.dry(398, 508, 278, 564, 9, T.red, 4);
        b.text('偏离标准答案', 341, 583, 20, T.red);
      }
    }
    if (this.g.state.stats.academic < 40 || this.g.state.stats.fatigue > 65) {
      b.rect(1135, 246, 126, 78, 'rgba(224,219,204,.6)', 5);
      b.text('三好学生', 1198, 275, 17, '#85877b');
      for (let i = 0; i < 3; i++)
        b.line(
          1152 + i * 31,
          312,
          1152 + i * 31,
          329 + Math.sin(t * 0.5 + i) * 14,
          2,
          'rgba(72,73,66,.4)',
          i,
        );
    }
  }
}
export function familyNotice(b: InkBrush, track: string, t: number) {
  const x = 759,
    y = 290;
  b.rect(x - 260, y - 63, 520, 126, '#f3f0e8', 31, '#777b70');
  b.line(x - 246, y - 45, x - 246, y + 42, 4, T.red);
  b.text(
    track === 'GAMING' ? '微信转账　¥1,000' : track === 'ACADEMIC' ? '教务通知' : '家族群　·　二叔',
    x - 222,
    y - 33,
    19,
    T.red,
    'left',
    600,
  );
  const msg =
    track === 'GAMING'
      ? '妈：你爸这周加班腰又犯了，你在学校吃好点，别熬夜。'
      : track === 'ACADEMIC'
        ? '成绩排名已公示，你的名字在保研红线下方第 3 行。'
        : '听说你在学校瞎折腾？早点回来考个编才是正经事。';
  interpolatedLines(b, msg, x - 220, y + 1, 24, 16, 1.5);
  b.text('×', x + 233 + Math.sin(t * 34) * (t < 2.2 ? 2 : 0), y - 36, 23, t < 2.2 ? T.wash : T.red);
}
export function dinner(b: InkBrush, t: number, hits: number) {
  const c = b.c;
  insetPaper(b);
  const scale = 1 - hits * 0.1;
  c.save();
  c.translate(720, 420);
  c.scale(scale, scale * 0.73);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.15,
      x = Math.cos(a) * 392,
      y = Math.sin(a) * 313;
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2);
    b.shape(
      [
        [-65, 59],
        [-59, 20],
        [-33, -8],
        [32, -8],
        [58, 20],
        [78, 73],
      ],
      '#414640',
      5 + i,
      3,
    );
    b.dot(0, -11, 27, 35, '#51574f', 0.04);
    c.restore();
    b.line(x * 0.86, y * 0.86, x * 0.26, y * 0.23, 1, 'rgba(55,58,53,.23)', i);
  }
  b.dot(0, 0, 329, 246, '#65695e');
  b.dot(0, -4, 324, 239, '#e5e3d6');
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 + 0.17,
      x = Math.cos(a) * 243,
      y = Math.sin(a) * 168;
    b.dot(x, y, 36, 23, '#a1a397');
    b.dot(x, y - 2, 31, 20, '#eeeade');
    b.line(x + 32, y + 19, x + 72, y - 14, 2.6, T.mid, n);
    b.line(x + 36, y + 24, x + 76, y - 9, 2.6, T.mid, n);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.04;
    b.dot(Math.cos(a) * 112, Math.sin(a) * 72, 36, 22, '#9da294');
    b.splatter(Math.cos(a) * 112, Math.sin(a) * 72, 20, i, '#5a6156', 11);
  }
  if (hits) b.dot(84, 89, 17 + 18 * hits, 8 + 8 * hits, 'rgba(47,50,45,.63)', -0.3);
  c.restore();
  b.stamp('笑着点头', 720, 421, 85, 0.025);
  const index = Math.min(3, Math.max(hits, Math.floor(t / 3.7)));
  const positions = [
    [480, 196],
    [930, 232],
    [539, 604],
    [912, 586],
  ];
  const [x, y] = positions[index];
  paperLabel(b, relatives[index], x, y, relatives[index].length * 16 + 32, true);
}
export function flashPaper(b: InkBrush, title: string, body: string, t: number) {
  const c = b.c;
  insetPaper(b);
  wash(c, 738, 380, 470, 185, 'rgba(200,52,42,.08)', 'rgba(200,52,42,0)');
  b.text(title, 720, 365, 48, T.deep, 'center', 650);
  b.text(body, 720, 442, 22, T.wash);
  for (let i = 0; i < 9; i++) {
    const x = 344 + hash2D(i, 8) * 744;
    b.dry(x, 501 + i * 3, x + 60 * Math.sin(t + i), 496 + i * 3, 2, 'rgba(109,115,101,.28)', i, 3);
  }
}
