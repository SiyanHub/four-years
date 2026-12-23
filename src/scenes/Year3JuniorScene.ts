import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import type { InkBrush } from '../ink/InkBrush';
import { T } from '../story/theme';
import { promises, edits, truths, reply } from '../story/copywriting';
import { awaken, secondOrdeal } from '../story/awakening';
import { changeStats, remember, knife, clamp, type Point } from '../core/types';
import { heading, note, paperLabel, interpolatedLines } from '../ink/ScenePaper';
import { ExamGhost, insetPaper, familyNotice, flashPaper } from '../ink/PsychologicalScenes';
import { ShatterPhysics } from '../physics/ShatterPhysics';
import { PopupFloodEngine } from '../physics/PopupFloodEngine';
import { BalanceBeamPhysics } from '../physics/BalanceBeamPhysics';
import { drawTide } from '../ink/InkTide';
import { hash2D, signedHash } from '../ink/SeededNoise';
const academicCards = [
  '真题三刷',
  '调剂线暴涨',
  '考公报录比 120:1',
  '已读不回',
  '名额已满',
  '简历初筛未通过',
  '复试名单',
  '调剂已满',
];
const obstacles = [
  '挂科欠账',
  '空白简历',
  '自我怀疑',
  '落后的两年',
  '两年空白',
  '挂科清考',
  '自我否定',
];
const stones = ['明天再说', '还来得及吧', '再躺一天', '已经晚了'];
const shardPos: Point[] = [
  [455, 570],
  [925, 557],
  [609, 296],
];
export class Year3JuniorScene extends BaseScene {
  private shatter = new ShatterPhysics(this.app);
  private pop = new PopupFloodEngine(this.app, true);
  private beam = new BalanceBeamPhysics(this.app, true);
  private ghost = new ExamGhost(this.app);
  private rocks = [0, 0, 0, 0];
  private serial = 0;
  private nextCard = 0;
  private offer = false;
  private markTime = -1;
  private notified = false;
  private round = 0;
  private roundTime = 0;
  private inkNeedle = 545;
  private avalanche: { x: number; y: number; v: number; floor: number; i: number }[] = [];
  private users = new Set<number>();
  private drag = -1;
  private lastEdit = -1;
  private remaining = '';
  private eraseDelay = 0;
  private held = false;
  private typed = 0;
  private minSilence = 0;
  private lastRock = -1;
  get caption() {
    if (this.phase === 'boomerang')
      return (
        promises.find((p) => p.id === this.s.promise18)!.label +
        '\n' +
        edits[this.s.promise18].slice(0, this.lastEdit + 1).join(' → ')
      );
    if (this.phase === 'erase') return this.remaining;
    if (this.phase === 'typing') return reply.slice(0, this.typed);
    if (this.phase === 'send' || this.phase === 'sent') return reply;
    if (this.markTime >= 0) return '成绩排名已公示，你的名字在保研红线下方第 3 行。';
    return '';
  }
  get group() {
    return 'year3-' + this.s.currentTrack;
  }
  enter() {
    if (secondOrdeal(this.app)) this.startOrdeal();
    else this.climax();
  }
  startOrdeal() {
    this.set('stones', '在石块落地前，每块敲两下，撕开最后一年');
    this.app.juice.cursor.mode = 'BLADE';
    this.app.audio.cut(520);
  }
  private climax() {
    this.inkNeedle = 545 - (this.s.stats.academic - 30) * 0.48;
    this.app.audio.profile(3, this.s.currentTrack);
    const k = this.s.currentTrack;
    this.set(
      'year3-play',
      k === 'AWAKENED'
        ? '按住挥过积压的词条，把落下的日子一笔追回来'
        : k === 'ACADEMIC'
          ? '划开挡路的词条，沿着黑针去追红色分数线'
          : k === 'STARTUP'
            ? '稳住天平，把核心用户的纸片拖回项目册'
            : '点掉清考通知，抓紧补回学分',
    );
    this.app.juice.cursor.mode =
      k === 'AWAKENED' || k === 'ACADEMIC' ? 'BLADE' : k === 'STARTUP' ? 'GRAB' : 'DEFAULT';
    this.nextCard = 0;
  }
  private stonePos(i: number): Point {
    return [341 + i * 252, Math.min(614, 208 + this.time * 62) + Math.sin(i * 2) * 21];
  }
  private rockInput(e: Gesture) {
    if (e.kind !== 'down' && !(e.kind === 'move' && e.held && e.speed > 290)) return;
    for (let i = 0; i < 4; i++) {
      const [x, y] = this.stonePos(i);
      if (this.rocks[i] >= 2 || Math.abs(e.x - x) > 115 || Math.abs(e.y - y) > 64) continue;
      if (e.kind === 'move' && this.lastRock === i) return;
      this.lastRock = i;
      this.rocks[i]++;
      this.app.audio.sfx('cardTear');
      this.app.juice.impact(0.32, this.rocks[i] === 2 ? 50 : 35);
      this.app.juice.pool.spawn(
        this.rocks[i] === 2 ? 'stoneShard' : 'inkSplatter',
        x,
        y,
        this.rocks[i] === 2 ? 6 : 4,
        T.mid,
      );
      break;
    }
  }
  private addCard() {
    const i = this.serial++,
      aw = this.s.currentTrack === 'AWAKENED';
    this.shatter.add(
      (aw ? obstacles : academicCards)[i % (aw ? obstacles.length : academicCards.length)],
      407 + (i % 3) * 267 + signedHash(i, 16) * 36,
      245 + (i % 2) * 105,
      aw ? 205 : 198,
      63,
      aw ? 24 : 10,
    );
  }
  private spawnAvalanche() {
    if (this.avalanche.length) return;
    for (let i = 0; i < 37; i++) {
      const col = i % 7;
      this.avalanche.push({
        x: 367 + col * 112 + signedHash(i, 3) * 29,
        y: -65 - Math.floor(i / 7) * 87 - hash2D(i, 4) * 135,
        v: 0,
        floor: 602 - Math.floor(i / 7) * 33,
        i,
      });
    }
    this.app.audio.cut(330);
    this.app.juice.impact(0.64, 60);
    this.app.audio.sfx('stampThud');
  }
  private finishWork() {
    const k = this.s.currentTrack,
      h = this.shatter.hits;
    if (k === 'ACADEMIC')
      changeStats(this.s, {
        academic: h < 3 ? -16 : h >= 7 ? 9 : 0,
        grit: h >= 3 ? 4 : 0,
        spark: h >= 4 ? 8 : 0,
        fatigue: 8,
      });
    if (k === 'AWAKENED')
      changeStats(this.s, {
        academic: Math.min(34, h * 3),
        spark: Math.min(28, h * 3),
        grit: Math.min(12, h),
        fatigue: -8,
      });
    if (k === 'GAMING')
      changeStats(this.s, {
        academic: this.pop.closed >= 6 ? 33 : this.pop.closed >= 3 ? 18 : 0,
        grit: Math.min(10, this.pop.closed),
        fatigue: 10,
      });
    if (k === 'STARTUP')
      changeStats(this.s, {
        academic: this.users.size >= 2 ? 17 : 0,
        spark: this.users.size * 4,
        connection: this.users.size * 2,
        fatigue: this.beam.badTime > 2.2 ? 9 : 3,
      });
    remember(
      this.s,
      '大三 · ' +
        {
          GAMING: '清考与离校倒计时',
          ACADEMIC: '红章压下最后一道线',
          STARTUP: '路演散场后的账本',
          AWAKENED: '逆风追回失去的日子',
        }[k as 'AWAKENED'],
      'climax',
      k === 'AWAKENED' ? 0.65 : k === 'GAMING' && this.pop.closed < 3 ? -0.65 : 0.12,
    );
    knife(this.s, 'promise');
    this.app.audio.cut(2300);
    this.set('boomerang', '认出这张纸了吗？这是你十八岁写下的那句话');
    this.app.juice.cursor.mode = 'DEFAULT';
  }
  private chat() {
    this.remaining = truths[this.s.currentTrack];
    this.held = false;
    this.eraseDelay = 0;
    knife(this.s, 'chat');
    this.set('erase', '按住或连点退格，把没能说出口的真话删掉');
  }
  private erase() {
    if (!this.remaining.length) return;
    this.remaining = Array.from(this.remaining).slice(0, -1).join('');
    this.app.audio.sfx('backspaceTick');
    if (!this.remaining) {
      this.held = false;
      this.typed = 0;
      this.set('typing', '输入框空了，光标还在闪');
    }
  }
  private send() {
    this.app.audio.sfx('stampThud');
    this.app.juice.impact(0.38, 28);
    this.minSilence = 0.19;
    this.set('sent', '✓ 真懂事');
  }
  update(dt: number) {
    if (this.phase === 'stones') {
      if (this.rocks.every((n) => n === 2)) {
        awaken(this.app, 3);
        this.set('late-break', '人生没有标准答案，这一题我自己写。');
        this.app.transition.start('crimson-slash', () => this.climax());
      } else if (this.time >= 6.5) {
        this.app.audio.cut(400);
        this.set('late-missed', '那一年，还是把闹钟按了下去');
      }
      return;
    }
    if (this.phase === 'late-missed') {
      if (this.time > 1.05) this.climax();
      return;
    }
    if (this.phase === 'year3-play') {
      const k = this.s.currentTrack;
      if (k === 'GAMING') {
        this.pop.update(dt, this.time);
        this.app.audio.cut(18000 - clamp(this.time / 20) * 17600, 0.8);
      } else if (k === 'STARTUP') {
        this.beam.update(dt);
        this.shatter.update(dt);
        this.nextCard -= dt;
        if (this.nextCard <= 0 && this.shatter.cards.length < 3) {
          const i = this.serial++;
          this.shatter.add(
            ['暂不考虑', '等待下一轮', '散伙预警'][i % 3],
            445 + (i % 3) * 118,
            245 + (i % 2) * 63,
            140,
            44,
            12,
          );
          this.nextCard = 2.4;
        }
      } else {
        this.shatter.update(dt);
        this.nextCard -= dt;
        if (this.nextCard <= 0 && this.shatter.cards.length < (k === 'AWAKENED' ? 6 : 5)) {
          this.addCard();
          this.nextCard = k === 'AWAKENED' ? 0.85 : 1.4;
        }
        if (k === 'ACADEMIC') {
          this.roundTime += dt;
          const line = 421 - this.round * 51;
          this.inkNeedle -= dt * (this.round < 4 ? 23 : 3);
          if (this.round < 4 && this.inkNeedle <= line + 26) {
            this.round++;
            this.roundTime = 0;
            this.app.audio.sfx('stampThud');
            if (this.round === 4) this.spawnAvalanche();
          }
          if (this.time > 20) this.spawnAvalanche();
          for (const a of this.avalanche) {
            if (a.y < a.floor) {
              a.v += 725 * dt;
              a.y = Math.min(a.floor, a.y + a.v * dt);
            }
          }
        }
      }
      if (k === 'ACADEMIC' && !this.notified && this.time > 4.1) {
        this.notified = true;
        this.markTime = 0;
        knife(this.s, 'message');
        this.app.audio.sfx('wechatPing');
      }
      if (this.markTime >= 0) {
        this.markTime += dt;
        if (this.markTime > 4.1) this.markTime = -1;
      }
      if (!this.offer && this.time > 10) {
        this.offer = true;
        this.app.opps?.offer();
      }
      if (this.time >= (k === 'AWAKENED' ? 18 : 26) && !this.app.opps?.active) this.finishWork();
      return;
    }
    if (this.phase === 'boomerang') {
      const n = Math.min(
        edits[this.s.promise18].length - 1,
        Math.floor(Math.max(0, this.time - 1) / 1.2),
      );
      if (n !== this.lastEdit) {
        this.lastEdit = n;
        this.app.audio.sfx('redPenCross');
      }
      if (this.time > 6.4) this.chat();
    } else if (this.phase === 'erase') {
      this.eraseDelay -= dt;
      if (((this.held && this.app.input.isDown) || this.time > 24) && this.eraseDelay <= 0) {
        this.erase();
        this.eraseDelay = 0.095;
      }
    } else if (this.phase === 'typing') {
      this.typed = Math.max(0, Math.floor((this.time - 0.8) * 17));
      if (this.typed >= reply.length) this.set('send', '轻点发送，把这句报平安递出去');
    } else if (this.phase === 'send' && this.time > 19) this.send();
    else if (this.phase === 'sent') {
      if (this.time >= this.minSilence) this.app.audio.silent(true);
      if (this.time >= 1.42) this.app.go(4);
    }
  }
  input(e: Gesture) {
    if (this.phase === 'stones') {
      if (e.kind === 'up') this.lastRock = -1;
      else this.rockInput(e);
      return;
    }
    if (this.phase === 'year3-play') {
      if (
        this.markTime >= 0 &&
        e.kind === 'down' &&
        Math.abs(e.x - 759) < 260 &&
        Math.abs(e.y - 290) < 65
      ) {
        if (this.markTime > 2.2) this.markTime = -1;
        return;
      }
      if (this.ghost.input(e)) return;
      const k = this.s.currentTrack;
      if (k === 'STARTUP') {
        if (e.kind === 'down')
          this.drag = shardPos.findIndex(
            ([x, y], i) => !this.users.has(i) && Math.hypot(x - e.x, y - e.y) < 56,
          );
        if (e.kind === 'up' && this.drag >= 0) {
          if (Math.abs(e.x - 1010) < 101 && Math.abs(e.y - 335) < 86) {
            this.users.add(this.drag);
            this.app.audio.sfx('opportunityCatch');
          }
          this.drag = -1;
        }
        if (this.drag < 0 && !this.shatter.input(e)) this.beam.input(e);
      } else if (k === 'GAMING') this.pop.input(e);
      else {
        const n = this.shatter.input(e);
        if (n) this.inkNeedle -= 7 * n;
      }
      return;
    }
    if (this.phase === 'boomerang' && e.kind === 'down' && this.time > 4) this.chat();
    else if (this.phase === 'erase') {
      if (e.kind === 'key' && e.key === 'Backspace') this.erase();
      if (e.kind === 'down' && Math.abs(e.x - 724) < 183 && Math.abs(e.y - 532) < 58) {
        this.held = true;
        this.erase();
        this.eraseDelay = 0.25;
      }
      if (e.kind === 'up') this.held = false;
    } else if (
      this.phase === 'send' &&
      ((e.kind === 'down' && Math.abs(e.x - 908) < 105 && Math.abs(e.y - 529) < 55) ||
        (e.kind === 'key' && e.key === 'Enter'))
    )
      this.send();
  }
  draw(b: InkBrush) {
    if (this.phase === 'stones') {
      insetPaper(b);
      heading(b, '大 三 上', '最后一年通牒', '距毕业仅剩 365 天', 127, 170, 41);
      b.text('365 天', 720, 596, 61, '#aaada2', 'center', 600, T.mono);
      this.rocks.forEach((n, i) => {
        if (n === 2) return;
        const [x, y] = this.stonePos(i);
        b.shape(
          [
            [x - 111, y - 39],
            [x - 84, y - 59],
            [x + 85, y - 52],
            [x + 113, y - 22],
            [x + 99, y + 48],
            [x - 92, y + 55],
          ],
          T.mid,
          11 + i,
          4,
        );
        b.text(stones[i], x, y, 25, T.paper);
        if (n) {
          for (let j = 0; j < 3; j++)
            b.path(
              [
                [x, y],
                [x + 12 + j * 8, y - 5 + j * 9],
                [x + (j - 1) * 63, y + 41 - j * 35],
              ],
              2,
              T.red,
              7 + j,
            );
        }
      });
      return;
    }
    if (this.phase === 'late-break' || this.phase === 'late-missed') {
      flashPaper(
        b,
        this.phase === 'late-break' ? '绝境撕开最后一道光' : '……明天再说吧。',
        '大三上 · 最后一年通牒',
        this.time,
      );
      return;
    }
    if (this.phase === 'boomerang') {
      insetPaper(b);
      const p = promises.find((a) => a.id === this.s.promise18)!;
      b.c.save();
      b.c.translate(0, -(Math.max(0, 1 - this.time / 0.65) ** 2) * 360);
      b.rect(311, 206, 815, 376, '#e9e3d2', 18, T.wash);
      b.text('录取通知书背面　·　十八岁的字迹', 720, 263, 17, T.wash);
      b.text(p.label, 720, 343, 31, T.mid);
      if (this.time > 0.85) b.dry(447, 350, 1008, 333, 8, T.red, 9, 12);
      edits[p.id].forEach((s, i) => {
        if (this.time > 1 + i * 1.2) {
          b.text(s, 720, 404 + i * 41, 23, i === edits[p.id].length - 1 ? T.deep : T.red);
          if (this.time > 2.1 + i * 1.2 && i < edits[p.id].length - 1)
            b.line(548, 407 + i * 41, 892, 396 + i * 41, 2, T.red);
        }
      });
      b.c.restore();
      return;
    }
    if (['erase', 'typing', 'send', 'sent'].includes(this.phase)) {
      insetPaper(b);
      b.rect(384, 165, 672, 450, '#e7e5da', 11, T.mid);
      b.rect(398, 180, 644, 59, T.paper, 17);
      b.text('‹', 432, 205, 30, T.wash);
      b.text(this.s.currentTrack === 'STARTUP' ? '爸妈' : '妈', 720, 209, 24, T.mid);
      b.text('23:47', 972, 208, 15, T.wash, 'center', 400, T.mono);
      b.text('对方很久以前发来的消息', 718, 276, 13, T.wash);
      paperLabel(b, '最近在学校还好吗？', 573, 321, 246);
      b.rect(423, 376, 592, 100, T.paper, 7, T.wash);
      interpolatedLines(
        b,
        this.phase === 'erase'
          ? this.remaining
          : reply.slice(0, this.phase === 'typing' ? this.typed : reply.length),
        446,
        409,
        25,
        20,
        1.5,
      );
      if (this.phase === 'erase' || this.phase === 'typing') {
        paperLabel(b, '⌫　删掉这句', 724, 531, 223, true);
        b.text('发送', 908, 531, 18, '#a2a396');
      } else if (this.phase === 'send') paperLabel(b, '发送', 908, 531, 147, true);
      else {
        b.c.save();
        b.c.translate(873, 524);
        b.c.rotate(-0.08);
        b.rect(-92, -28, 184, 56, 'rgba(243,240,232,.90)', 8, T.red);
        b.text('✓ 真懂事', 0, 0, 27, T.red);
        b.c.restore();
      }
      return;
    }
    const k = this.s.currentTrack;
    heading(
      b,
      '大 三',
      k === 'GAMING'
        ? '清考之前'
        : k === 'STARTUP'
          ? '路演散场'
          : k === 'ACADEMIC'
            ? '永远差一点'
            : '逆风追赶',
      '',
      104,
      120,
      38,
    );
    if (k === 'GAMING') {
      this.pop.draw(b, this.time);
      drawTide(b, Math.min(0.26, 0.06 + this.time * 0.008), this.time);
    } else if (k === 'STARTUP') {
      this.beam.draw(b);
      this.shatter.draw(b);
      b.rect(929, 276, 162, 111, T.warmPaper, 4, T.wash);
      b.text('核心用户册', 1010, 310, 18, T.mid);
      b.text(this.users.size + ' / 3', 1010, 348, 16, T.red);
      shardPos.forEach(([x, y], i) => {
        if (!this.users.has(i))
          paperLabel(
            b,
            '用户 ' + (i + 1),
            this.drag === i ? this.app.input.x : x,
            this.drag === i ? this.app.input.y : y,
            99,
            true,
          );
      });
    } else {
      if (k === 'ACADEMIC') {
        const u = clamp(this.roundTime / 0.38),
          ease = 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
          line = 421 - this.round * 51 + (this.round ? 51 * (1 - ease) : 0);
        b.dry(287, line, 1213, line - 3, 6, T.red, 7);
        b.line(306, 588, 308, this.inkNeedle, 5, T.deep);
        b.text(
          ['课程学分', '大三绩点', '模考分数线', '上岸门槛', '永远差一点'][this.round],
          215,
          line,
          17,
          T.mid,
        );
        if (this.roundTime < 1.25 && this.round) {
          b.text('分数线又涨了 12 分', 998, line + 40, 16, T.red);
          b.dry(380, line + 48, 1100, line + 45, 2, 'rgba(200,52,42,.34)', 6, 6);
        }
      } else {
        const margin = Math.max(0, 1 - this.shatter.hits * 0.05);
        b.c.save();
        b.c.globalAlpha = margin * 0.63;
        b.dry(155, 615, 429, 199, 54, T.mid, 81, 48);
        b.c.restore();
        b.text('× ' + this.shatter.hits, 1161, 212, 35, T.red);
      }
      this.shatter.draw(b);
      for (const a of this.avalanche) {
        b.rect(a.x - 63, a.y - 16, 126, 32, '#e4d8c9', a.i, T.red);
        b.text(['调剂已满', '考公 120:1', '初筛未通过'][a.i % 3], a.x, a.y, 15, T.red);
      }
    }
    this.ghost.draw(b, this.time);
    if (this.markTime >= 0) familyNotice(b, k, this.markTime);
  }
}
