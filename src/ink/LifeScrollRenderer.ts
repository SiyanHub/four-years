import { InkBrush, surface, wash } from './InkBrush';
import { T, years } from '../story/theme';
import type { GameState, Point } from '../core/types';
import { opportunities } from '../story/opportunities';
import { endingById } from '../story/endings';
import { exportPlate } from './EndingIllustrations';
import type { AssetManifest } from '../engine/AssetManifest';
import { hash2D } from './SeededNoise';
import { knifeNames } from '../story/copywriting';
function lines(
  b: InkBrush,
  text: string,
  x: number,
  y: number,
  w: number,
  size: number,
  limit = 2,
  color = T.mid,
) {
  const c = b.c;
  c.save();
  c.font = size + 'px ' + T.serif;
  let current = '',
    row = 0;
  for (const ch of Array.from(text)) {
    if (c.measureText(current + ch).width > w && current) {
      b.text(current, x, y + row * (size + 8), size, color, 'left');
      row++;
      current = '';
      if (row >= limit) break;
    }
    current += ch;
  }
  if (row < limit && current) b.text(current, x, y + row * (size + 8), size, color, 'left');
  c.restore();
}
export class LifeScrollRenderer {
  constructor(private manifest: AssetManifest) {}
  render(s: GameState) {
    if (!s.resolvedEnding) throw Error('长卷需要毕业题记');
    const id = s.resolvedEnding,
      e = endingById(id),
      a = surface(900, 1600),
      c = a.getContext('2d')!,
      b = new InkBrush(c, 11);
    c.fillStyle = T.paper;
    c.fillRect(0, 0, 900, 1600);
    for (let j = 0; j < 2300; j++) {
      const x = hash2D(j, 24) * 900,
        y = hash2D(j, 27) * 1600;
      b.line(x, y, x + 1 + hash2D(j, 28) * 8, y + 1, 0.7, 'rgba(91,85,64,.11)', j, 0.3);
    }
    wash(c, 889, 1590, 434, 345, 'rgba(139,121,82,.13)', 'rgba(139,121,82,0)');
    b.dry(42, 38, 858, 38, 3, T.mid, 16, 9);
    b.text('四年', 65, 93, 59, T.deep, 'left', 650);
    b.text('THE FOUR YEARS', 209, 100, 17, T.mid, 'left', 400, T.mono);
    b.text(s.scrollSerial, 832, 89, 17, T.wash, 'right', 400, T.mono);
    b.text('大学四年人生水墨轨迹长卷', 69, 151, 23, T.mid, 'left');
    b.text('毕业纪念', 831, 154, 15, T.red, 'right');
    b.rect(59, 195, 782, 386, '#ece9de', 6);
    c.save();
    c.beginPath();
    c.rect(60, 196, 780, 384);
    c.clip();
    c.translate(60, 195);
    c.scale(780 / 800, 385 / 480);
    exportPlate(b, id, this.manifest);
    c.restore();
    b.path(
      [
        [59, 195],
        [841, 195],
        [841, 581],
        [59, 581],
        [59, 195],
      ],
      1.8,
      T.wash,
      5,
    );
    b.text(e.name, 66, 612, 29, T.red, 'left', 650);
    b.text(id + '　/　毕业题记', 833, 610, 15, T.wash, 'right', 400, T.mono);
    b.text('四年的起伏', 66, 670, 24, T.deep, 'left', 650);
    b.text('抓住 ●　错过 ○', 832, 673, 15, T.wash, 'right');
    const actX = (act: number) => 87 + act * 145,
      base = 808,
      marks = new Map<import('../core/types').TimelineEvent, Point>();
    const pts: Point[] = [];
    for (let act = 0; act < 6; act++) {
      const ev = s.timeline.filter((v) => v.act === act),
        x = actX(act);
      b.line(x, 716, x, 861, 1, '#c2c3b6', act);
      b.text(years[act], x, 882, 16, T.mid);
      if (!ev.length) {
        pts.push([x, base]);
        continue;
      }
      ev.forEach((v, i) => {
        const px = x + (ev.length > 1 ? (i / (ev.length - 1) - 0.5) * 78 : 0),
          py = base - v.altitude * 101;
        pts.push([px, py]);
        marks.set(v, [px, py]);
      });
    }
    b.shape([[pts[0][0], 853], ...pts, [pts[pts.length - 1][0], 853]], 'rgba(113,122,105,.14)', 12);
    b.path(pts, 4, T.mid, 17);
    for (const [event, [x, y]] of marks) {
      if (event.kind === 'awakening') {
        b.path(
          [
            [x - 9, y - 20],
            [x + 3, y - 7],
            [x - 3, y - 6],
            [x + 10, y + 11],
          ],
          4,
          T.red,
        );
        b.text(
          event.act === 2 ? '凌晨三点破晓' : '最后一年破晓',
          x,
          Math.min(y - 27, 733),
          13,
          T.red,
        );
      } else if (event.kind === 'opportunity_caught') b.dot(x, y, 5, 5, T.red);
      else if (event.kind === 'opportunity_missed') {
        b.dot(x, y + 9, 5, 5, T.wash);
        b.dot(x, y + 9, 3, 3, T.paper);
      }
    }
    b.line(66, 914, 835, 914, 1.3, T.wash, 9);
    b.text('曾经接住', 68, 954, 23, T.red, 'left');
    b.text('擦肩而过', 470, 954, 23, T.wash, 'left');
    const found = s.caughtOpportunities
        .map((x) => opportunities.find((v) => v.id === x)!)
        .filter(Boolean),
      miss = s.missedOpportunities
        .map((x) => opportunities.find((v) => v.id === x)!)
        .filter(Boolean);
    if (!found.length) b.text('这一程，自有它的来路。', 70, 1003, 17, T.wash, 'left');
    found.slice(0, 4).forEach((o, i) => {
      const y = 995 + i * 46;
      b.text('· ' + o.label, 70, y, 16, T.deep, 'left');
      const effect = Object.entries(o.stats)[0];
      const names: Record<string, string> = {
        academic: '学业',
        grit: '心力',
        spark: '实践',
        connection: '视野',
        fatigue: '疲惫',
      };
      b.text(
        years[o.act] + '　' + names[effect[0]] + (effect[1] > 0 ? '渐长' : '消退'),
        83,
        y + 21,
        13,
        T.wash,
        'left',
      );
    });
    if (!miss.length) b.text('留意到的，这次都接住了。', 470, 1003, 17, T.wash, 'left');
    miss.slice(0, 2).forEach((o, i) => lines(b, o.regret, 470, 995 + i * 70, 355, 16, 3));
    const memories = s.knivesExperienced.map((k) => knifeNames[k]).filter(Boolean);
    if (memories.length)
      lines(b, '仍然记得　' + memories.join(' · '), 70, 1204, 752, 16, 2, T.wash);
    b.line(65, 1250, 834, 1250, 1.2, T.wash);
    b.text('毕业那一天', 66, 1288, 18, T.red, 'left');
    e.poem.forEach((line, i) =>
      b.text(
        line.trim(),
        76,
        1342 + i * 43,
        Math.min(22, 641 / Array.from(line.trim()).length),
        T.mid,
        'left',
      ),
    );
    b.stamp(e.seal, 767, 1476, 116, -0.055);
    b.dry(61, 1554, 840, 1551, 2, T.mid, 6, 8);
    return a;
  }
}
