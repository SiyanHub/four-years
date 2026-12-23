import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import type { InkBrush } from '../ink/InkBrush';
import { T } from '../story/theme';
import { relatives } from '../story/copywriting';
import { heading } from '../ink/ScenePaper';
import { changeStats, knife, remember, clamp } from '../core/types';
import { PopupFloodEngine } from '../physics/PopupFloodEngine';
import { BalanceBeamPhysics } from '../physics/BalanceBeamPhysics';
import { ShatterPhysics } from '../physics/ShatterPhysics';
import { firstOrdeal, MidnightPlug, awaken } from '../story/awakening';
import { familyNotice, dinner, ExamGhost, flashPaper } from '../ink/PsychologicalScenes';
export class Year2SophomoreScene extends BaseScene {
  private pop = new PopupFloodEngine(this.app);
  private beam = new BalanceBeamPhysics(this.app);
  private shatter = new ShatterPhysics(this.app);
  private ghost = new ExamGhost(this.app);
  private plug?: MidnightPlug;
  private offered = false;
  private eventAge = -1;
  private notified = false;
  private dinnerHits = 0;
  private beat = 0;
  private cards = 0;
  get caption() {
    if (this.phase === 'dinner')
      return relatives[Math.min(3, Math.max(this.dinnerHits, Math.floor(this.time / 3.7)))];
    if (this.phase === 'plug') return '03:07　妈：“生活费还够吗？别熬太晚。”';
    if (this.eventAge >= 0)
      return this.s.currentTrack === 'GAMING'
        ? '微信转账 ¥1,000　妈：你爸这周加班腰又犯了，你在学校吃好点，别熬夜。'
        : '二叔：听说你在学校瞎折腾？早点回来考个编才是正经事。';
    return '';
  }
  get group() {
    return 'year2-' + this.s.initialTrack;
  }
  enter() {
    const k = this.s.currentTrack;
    this.set(
      'year2-play',
      k === 'GAMING'
        ? '试着把弹窗关掉，每一次点击都在翻动日历'
        : k === 'ACADEMIC'
          ? '划破压下来的词条，追一追那条红线'
          : '移动朱红支点，或敲掉账单稳住天平',
    );
    this.app.juice.cursor.mode = k === 'STARTUP' ? 'GRAB' : 'DEFAULT';
    for (let i = 0; i < 3; i++) this.addCard();
  }
  private addCard() {
    const i = this.cards++;
    this.shatter.add(
      ['绩点掉出前10%', '四六级刷分', '保研名单变动', '排名公示'][i % 4],
      477 + (i % 3) * 227,
      282 + (i % 2) * 94,
      190,
      60,
      9,
    );
  }
  private meal() {
    const s = this.s;
    if (s.currentTrack === 'GAMING') changeStats(s, { academic: -15, fatigue: 24 });
    if (s.currentTrack === 'ACADEMIC') changeStats(s, { academic: 18, grit: 12, fatigue: 22 });
    if (s.currentTrack === 'STARTUP')
      changeStats(
        s,
        this.beam.badTime > 2.2
          ? { fatigue: 18, spark: 8 }
          : { spark: 18, grit: 12, connection: 10 },
      );
    remember(
      s,
      '大二 · ' +
        {
          GAMING: '日历翻到六月',
          ACADEMIC: '书山红线又升了一寸',
          STARTUP: this.beam.badTime > 2.2 ? '账单压倒天平' : '守住学业与现金流',
        }[s.currentTrack as 'STARTUP'],
      'climax',
      s.currentTrack === 'STARTUP' && this.beam.badTime <= 2.2 ? 0.38 : -0.34,
    );
    knife(s, 'dinner');
    this.app.audio.sfx('dinnerMurmur');
    this.app.audio.cut(1100);
    this.eventAge = -1;
    this.set('dinner', '春节饭桌上，轻点桌心，笑着点头');
  }
  startOrdeal() {
    this.plug = new MidnightPlug(this.app);
    this.set('plug', '连点或向上硬拽电源，别让这一夜又这样过去');
    this.app.juice.cursor.mode = 'GRAB';
  }
  update(dt: number) {
    if (this.phase === 'year2-play') {
      const k = this.s.currentTrack;
      if (k === 'GAMING') {
        this.pop.update(dt, this.time);
        this.app.audio.cut(18000 - 17570 * clamp(this.time / 14), 0.5);
      } else if (k === 'STARTUP') this.beam.update(dt);
      else {
        this.shatter.update(dt);
        if (this.shatter.cards.length < 3) this.addCard();
      }
      if (!this.notified && k !== 'ACADEMIC' && this.time > 3) {
        this.notified = true;
        this.eventAge = 0;
        knife(this.s, 'message');
        this.app.audio.sfx('wechatPing');
      }
      if (this.eventAge >= 0) {
        this.eventAge += dt;
        if (this.eventAge > 5) this.eventAge = -1;
      }
      if (this.time >= 9 && !this.offered) {
        this.offered = true;
        this.app.opps?.offer();
      }
      if (this.time >= 16 && !this.app.opps?.active) this.meal();
    } else if (this.phase === 'dinner') {
      this.beat += dt;
      if (this.beat > 3.1) {
        this.beat = 0;
        this.app.audio.sfx('dinnerMurmur');
      }
      if (this.time > 15 || this.dinnerHits >= 4) {
        if (firstOrdeal(this.app)) this.startOrdeal();
        else this.app.go(3, 'fade-black');
      }
    } else if (this.phase === 'plug' && this.plug) {
      this.plug.update(dt);
      if (this.plug.progress >= 7) {
        awaken(this.app, 2);
        this.set('breakthrough', '哪怕从这一秒开始，也还来得及。');
      } else if (this.time >= 16) {
        this.set('defer', '……明天再说吧。');
        remember(this.s, '大二下 · 电源线缩回黑夜', 'climax', -0.58);
      }
    } else if (this.phase === 'breakthrough' && this.time > 1.25) this.app.go(3, 'crimson-slash');
    else if (this.phase === 'defer' && this.time > 1.4) this.app.go(3, 'ink-flood');
  }
  input(e: Gesture) {
    if (this.phase === 'plug') {
      this.plug?.input(e);
      return;
    }
    if (this.phase === 'dinner') {
      if (e.kind === 'down' && Math.hypot(e.x - 720, e.y - 421) < 110) {
        this.dinnerHits++;
        this.app.audio.sfx('stampThud');
        this.app.audio.cut(1000 - this.dinnerHits * 145);
        this.app.juice.impact(0.14);
      }
      return;
    }
    if (this.phase !== 'year2-play') return;
    if (
      this.eventAge >= 0 &&
      e.kind === 'down' &&
      Math.abs(e.x - 759) < 260 &&
      Math.abs(e.y - 290) < 64
    ) {
      if (this.eventAge >= 2.2) this.eventAge = -1;
      return;
    }
    if (this.ghost.input(e)) return;
    if (this.s.currentTrack === 'GAMING') this.pop.input(e);
    else if (this.s.currentTrack === 'STARTUP') this.beam.input(e);
    else this.shatter.input(e);
  }
  draw(b: InkBrush) {
    if (this.phase === 'dinner') {
      dinner(b, this.time, this.dinnerHits);
      return;
    }
    if (this.phase === 'plug') {
      this.plug?.draw(b, this.time);
      return;
    }
    if (this.phase === 'breakthrough' || this.phase === 'defer') {
      flashPaper(
        b,
        this.phase === 'defer' ? '……明天再说吧。' : '哪怕从这一秒开始，也还来得及。',
        this.phase === 'defer' ? '天亮时，闹钟还会再响。' : '人生没有标准答案，这一题我自己写。',
        this.time,
      );
      return;
    }
    const k = this.s.currentTrack;
    heading(
      b,
      '大 二',
      k === 'GAMING' ? '最后一把' : k === 'ACADEMIC' ? '再高一寸' : '两头的重量',
      '',
      108,
      123,
      39,
    );
    if (k === 'GAMING') this.pop.draw(b, this.time);
    else if (k === 'STARTUP') this.beam.draw(b);
    else {
      const y = 384 - Math.min(105, this.time * 5);
      b.dry(311, y, 1138, y - 7, 7, T.red, 13, 13);
      this.shatter.draw(b);
    }
    this.ghost.draw(b, this.time);
    if (this.eventAge >= 0) familyNotice(b, k, this.eventAge);
  }
}
