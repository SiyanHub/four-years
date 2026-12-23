import type { GameApp } from '../core/GameApp';
import type { Gesture } from '../core/InputManager';
import { InkBrush, wash } from '../ink/InkBrush';
import { T } from './theme';
import { remember, changeStats, knife, clamp } from '../core/types';
import { drawTide } from '../ink/InkTide';
import { note } from '../ink/ScenePaper';
export const firstOrdeal = (g: GameApp) =>
  g.state.currentTrack === 'GAMING' || g.state.stats.fatigue >= 42;
export const secondOrdeal = (g: GameApp) =>
  g.state.currentTrack !== 'AWAKENED' &&
  (g.state.currentTrack === 'GAMING' || g.state.stats.fatigue >= 62);
export function awaken(g: GameApp, act: 2 | 3) {
  g.state.currentTrack = 'AWAKENED';
  g.state.awakenedAtAct = act;
  changeStats(g.state, { grit: 25, fatigue: -25 });
  remember(
    g.state,
    act === 2 ? '大二下 · 凌晨三点拔掉电源' : '大三上 · 绝境撕开最后一道光',
    'awakening',
    0.75,
  );
  knife(g.state, 'release');
  g.storage.data.awakenedEver = true;
  g.storage.save();
  g.audio.profile(act, 'AWAKENED');
  g.audio.sfx('awakeningBurst');
  g.audio.cut(18000, 0.15);
  g.juice.impact(0.88, 60);
  g.juice.pool.spawn('vermilionSpark', 720, 350, 52, T.red);
  g.sync();
}
export class MidnightPlug {
  progress = 0;
  private since = 0;
  private pull = 0;
  private retreated = false;
  private tapped = false;
  constructor(private app: GameApp) {
    app.audio.cut(420, 0.3);
  }
  update(dt: number) {
    this.since += dt;
    if (this.since > 1.1 && !this.retreated && this.progress > 0) {
      this.retreated = true;
      this.progress = Math.max(0, this.progress - (0.28 - this.app.state.stats.grit * 0.0011));
    }
  }
  input(e: Gesture) {
    if (e.kind === 'down') {
      this.tapped = Math.abs(e.x - 1010) < 186 && Math.abs(e.y - 419) < 107;
      this.pull = 0;
      if (this.tapped) this.yank();
    }
    if (e.kind === 'move' && e.held && this.tapped) {
      this.pull += Math.max(0, -e.dy);
      if (this.pull > 40) {
        this.pull = 0;
        this.yank();
      }
    }
    if (e.kind === 'up') this.tapped = false;
  }
  private yank() {
    this.progress = Math.min(7, Math.floor(this.progress + 0.28) + 1);
    this.since = 0;
    this.retreated = false;
    this.app.state.counters.awakeningStruggles++;
    this.app.audio.sfx('plugYank', this.progress);
    this.app.juice.impact(
      (0.28 + 0.06 * this.progress) * (1.14 - this.app.state.stats.grit * 0.002),
    );
    this.app.juice.pool.spawn('vermilionSpark', 1052 - this.progress * 5.5, 419, 6, T.red);
  }
  draw(b: InkBrush, t: number) {
    const c = b.c;
    c.fillStyle = 'rgba(21,23,24,.90)';
    c.fillRect(48, 110, 1344, 578);
    drawTide(b, 0.24 + clamp(t / 10) * 0.44, t, this.app.input.x);
    b.text('03:07', 193, 224, 65, '#dad9cd', 'left', 500, T.mono);
    b.text('凌晨三点断电夜', 193, 290, 30, T.paper, 'left');
    const text = [
      '全栋熄灯第 187 分钟，只有你的屏幕还亮着。',
      '妈：“生活费还够吗？别熬太晚。”',
      '桌角堆着三张红字预警，黑水已经漫到膝盖。',
    ];
    for (let i = 0; i < 3; i++)
      if (t > 0.65 * i) b.text(text[i], 193, 343 + i * 37, 17, '#d3d1c6', 'left');
    b.rect(1062, 355, 72, 124, '#a6a79e', 6, T.deep);
    b.rect(1071, 369, 53, 96, '#c6c4b8', 9, T.mid);
    b.dot(1101, 386, 4, 4, T.red);
    const x = 1056 - this.progress * 5.5;
    b.curve([245, 583], [691, 711 - this.progress * 19], [x - 68, 414], 12, '#787d72', 7);
    b.curve([246, 583], [690, 704 - this.progress * 19], [x - 68, 414], 7, T.deep, 3);
    c.save();
    c.translate(x, 415);
    this.app.compositor.manifest.paintObject(
      'year2/awakening_plug',
      b,
      this.app.state,
      [-140, -95, 202, 188],
    );
    c.restore();
    if (this.app.state.initialTrack !== 'GAMING') b.text('惯性', x - 35, 415, 16, T.paper);
    wash(c, 1086, 389, 24, 24, 'rgba(200,52,42,.4)', 'rgba(200,52,42,0)');
    note(b, '连点或向上硬拽　' + Math.ceil(this.progress) + ' / 7', 985, 547);
    b.text('✓ 真懂事', 555, 531, 25, '#87685f');
    b.text('距离高考还有 30 天', 1040, 227, 18, '#969688');
  }
}
