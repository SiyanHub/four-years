import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import { InkBrush } from '../ink/InkBrush';
import { T } from '../story/theme';
import { changeStats, remember, type TrackId, type Point } from '../core/types';
import { heading, paperLabel, note } from '../ink/ScenePaper';
import { lamp } from '../ink/RoomArt';
import { book } from '../ink/Scenery';
const labels = ['今晚开黑缺一个', '去占第一排座位', '写个小点子试试'],
  routes: TrackId[] = ['GAMING', 'ACADEMIC', 'STARTUP'],
  slots = ['prop_mouse', 'prop_books', 'prop_flyer'];
const invites = ['社团百团大战', '通宵桌游局', '周末夜爬', '联机邀约', '夜游操场', '临时聚餐'];
const slipPos: Point[] = [
  [430, 404],
  [516, 574],
  [893, 375],
  [993, 550],
];
export class Year1FreshmanScene extends BaseScene {
  private dragging = -1;
  private chosen = -1;
  private count = 0;
  private done = new Set<number>();
  private offered = false;
  private settle = 0;
  private springs = [0, 0, 0];
  private vel = [0, 0, 0];
  private lastHit = -1;
  private landed = false;
  get caption() {
    if (this.phase === 'choose') return '左　游戏鼠标　　中　专业真题　　右　招新传单';
    return this.phase === 'year1-seal'
      ? ['04:12　这把打完就睡。', '灯下的书，又高了一摞。', '首单 ¥300　草稿终于成了真。'][
          this.chosen
        ]
      : labels[this.chosen] || '';
  }
  get group() {
    return 'dorm';
  }
  enter() {
    this.set('choose', '把一件桌物拖入台灯光圈，或按住片刻');
    this.app.juice.cursor.mode = 'GRAB';
  }
  private choose(n: number) {
    if (this.chosen !== -1) return;
    this.dragging = -1;
    this.chosen = n;
    this.s.initialTrack = this.s.currentTrack = routes[n];
    remember(this.s, '大一秋 · ' + labels[n], 'track', [0.02, 0.24, 0.32][n]);
    this.app.audio.profile(1, routes[n]);
    this.app.audio.sfx('stampThud');
    this.app.sync();
    for (let i = 0; i < 3; i++)
      if (i !== n) this.app.juice.pool.spawn('paperAsh', 370 + i * 350, 524, 9);
    this.set(
      'year1-play',
      ['点掉桌面上的五个弹窗', '拨开飞来的邀约，把书塔垒稳', '把四张想法草稿拖进立项本'][n],
    );
  }
  private finish() {
    if (this.phase !== 'year1-play') return;
    const s = this.s;
    if (this.chosen === 0) changeStats(s, { academic: -8, fatigue: 18, connection: 6 });
    else if (this.chosen === 1) changeStats(s, { academic: 16, grit: 10, fatigue: 8 });
    else changeStats(s, { spark: 18, connection: 12, academic: -4 });
    this.app.audio.sfx('stampThud');
    this.app.juice.impact(0.38, 35);
    this.set(
      'year1-seal',
      ['凌晨四点，早八的闹钟落在桌上', '灯下的书又高了一摞', '四张草稿拼成了第一笔生意'][
        this.chosen
      ],
    );
  }
  update(dt: number) {
    const i = this.app.input;
    if (this.phase === 'choose') {
      for (let n = 0; n < 3; n++) {
        const want =
          Math.hypot(i.x - (370 + 350 * n), i.y - (n === 1 ? 520 : 540)) < 123 ||
          this.dragging === n
            ? 1
            : 0;
        this.vel[n] += (180 * (want - this.springs[n]) - 16 * this.vel[n]) * dt;
        this.springs[n] += this.vel[n] * dt;
      }
      if (this.dragging >= 0 && i.isDown && i.holdDuration >= 0.8) this.choose(this.dragging);
      return;
    }
    if (this.phase === 'year1-play') {
      if (this.time >= 5.5 && !this.offered) {
        this.offered = true;
        this.app.opps?.offer();
      }
      if (this.count >= [5, 6, 4][this.chosen]) this.settle += dt;
      if (((this.settle > 0.4 && this.time >= 6) || this.time >= 22) && !this.app.opps?.active)
        this.finish();
    }
    if (this.phase === 'year1-seal' && this.chosen === 0 && this.time >= 0.8 && !this.landed) {
      this.landed = true;
      this.app.audio.sfx('stampThud');
      this.app.juice.impact(0.38, 35);
    }
    if (this.phase === 'year1-seal' && this.time > 2.2) this.app.go(2);
  }
  private target(): Point {
    return this.chosen === 0
      ? [690 + Math.sin(this.count * 2.4) * 140, 372 + Math.cos(this.count * 1.7) * 74]
      : [
          525 + Math.sin(this.time * 0.62 + this.count * 1.9) * 152,
          393 + Math.cos(this.time * 0.55 + this.count) * 76,
        ];
  }
  input(e: Gesture) {
    if (this.phase === 'choose') {
      if (e.kind === 'down') {
        for (let i = 0; i < 3; i++)
          if (Math.hypot(e.x - (370 + 350 * i), e.y - (i === 1 ? 520 : 540)) < 119) {
            this.dragging = i;
            break;
          }
      }
      if (e.kind === 'up' && this.dragging >= 0) {
        if (e.y < 470 && Math.abs(e.x - 722) < 215) this.choose(this.dragging);
        this.dragging = -1;
      }
      return;
    }
    if (this.phase !== 'year1-play' || this.count >= [5, 6, 4][this.chosen]) return;
    if (this.chosen === 2) {
      if (e.kind === 'down') {
        const n = slipPos.findIndex(
          ([x, y], i) => !this.done.has(i) && Math.abs(e.x - x) < 77 && Math.abs(e.y - y) < 49,
        );
        this.dragging = n;
      }
      if (e.kind === 'up' && this.dragging >= 0) {
        if (Math.abs(e.x - 712) < 105 && Math.abs(e.y - 490) < 114) {
          this.done.add(this.dragging);
          this.count++;
          this.app.audio.sfx('cardTear');
        }
        this.dragging = -1;
      }
      return;
    }
    const [x, y] = this.target();
    if (
      (e.kind === 'down' || (this.chosen === 1 && e.kind === 'move' && e.held)) &&
      Math.abs(e.x - x) < (this.chosen === 0 ? 146 : 110) &&
      Math.abs(e.y - y) < 65 &&
      this.age - this.lastHit > 0.14
    ) {
      this.lastHit = this.age;
      this.count++;
      this.app.audio.sfx(this.chosen === 0 ? 'popupBeep' : 'cardTear');
      this.app.juice.pool.spawn('paperAsh', x, y, 4);
      if (this.chosen === 0) this.s.counters.popupsClosed++;
    }
  }
  draw(b: InkBrush) {
    const c = b.c;
    lamp(b, this.age);
    if (this.phase === 'choose') {
      for (let i = 0; i < 3; i++) {
        const drag = this.dragging === i,
          x = drag ? this.app.input.x : 370 + 350 * i,
          y = drag ? this.app.input.y : (i === 1 ? 520 : 540) - this.springs[i] * 12,
          k = 1 + this.springs[i] * 0.08;
        b.dot(x + 14, y + 37, 74 + this.springs[i] * 12, 8, 'rgba(35,36,30,.18)', -0.05);
        c.save();
        c.translate(x, y);
        c.scale(k, k);
        this.app.compositor.manifest.paintObject(
          'year1/' + slots[i],
          b,
          this.s,
          [-115, -92, 230, 184],
        );
        c.restore();
        paperLabel(b, labels[i], 370 + 350 * i, 632, 201, this.springs[i] > 0.5);
      }
      heading(b, '大 一', '灯下的三样东西', '', 109, 103, 34);
      if (this.dragging >= 0) {
        b.dot(722, 383, 109, 34, 'rgba(200,52,42,.085)');
        paperLabel(b, '松手落定', 722, 387, 125, true);
      }
      return;
    }
    if (this.phase === 'year1-seal') {
      if (this.chosen === 0) {
        b.text('04:12', 718, 337, 68, T.blue, 'center', 600, T.mono);
        const drop = 469 - (1 - Math.min(1, this.time / 0.8) ** 2) * 540;
        b.stamp('早八高数', 721, drop, 118, 0.09);
        if (this.landed) b.text('08:00　高数早八', 721, 563, 22, T.red, 'center', 600, T.mono);
      } else if (this.chosen === 1) {
        for (let i = 0; i < 9; i++)
          book(b, 610 + (i % 3) * 4, 559 - i * 17, 202 - i * 3, 15, 20 + i, i % 2 === 0);
      } else {
        b.stamp('首单成交', 720, 405, 117);
        note(b, '首单　¥300', 720, 532);
      }
      return;
    }
    if (this.chosen === 0) {
      if (this.count < 5) {
        const [x, y] = this.target();
        b.rect(x - 139, y - 58, 278, 116, '#e6e3d9', 6, T.mid);
        b.rect(x - 138, y - 57, 276, 29, '#526778', 6);
        b.text('宿舍消息', x - 118, y - 42, 13, T.paper, 'left');
        b.text('×', x + 117, y - 42, 24, T.paper);
        b.text(
          ['通宵五排', '外卖已放楼下', '再来一把', '这把打完就睡', '明天一定早起'][this.count],
          x,
          y + 15,
          24,
        );
      }
    } else if (this.chosen === 1) {
      for (let j = 0; j <= this.count + 1; j++)
        book(b, 680 + (j % 2) * 5, 555 - j * 19, 176, 18, j, j % 2 === 1);
      if (this.count < 6) {
        const [x, y] = this.target();
        paperLabel(b, invites[this.count], x, y, 178, true);
      }
    } else {
      b.rect(609, 386, 206, 202, '#e9e5d7', 7, T.wash);
      b.text('立 项 本', 712, 418, 17, T.wash);
      for (let n = 0; n < 4; n++) {
        const placed = this.done.has(n),
          drag = this.dragging === n,
          x = placed ? 664 + (n % 2) * 94 : drag ? this.app.input.x : slipPos[n][0],
          y = placed ? 474 + Math.floor(n / 2) * 56 : drag ? this.app.input.y : slipPos[n][1];
        paperLabel(b, ['痛点', '原型', '宣传', '第一单'][n], x, y, placed ? 81 : 126, placed);
      }
    }
  }
  jumpTrack(track: TrackId) {
    const n = routes.indexOf(track);
    if (n >= 0) this.choose(n);
  }
}
