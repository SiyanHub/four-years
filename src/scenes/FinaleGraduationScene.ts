import { BaseScene } from './BaseScene';
import type { Gesture } from '../core/InputManager';
import { InkBrush, wash } from '../ink/InkBrush';
import { T } from '../story/theme';
import { heading, paperLabel } from '../ink/ScenePaper';
import { endingById, evaluateEnding } from '../story/endings';
import { endingMotion } from '../ink/EndingIllustrations';
import { clamp, remember, type EndingId } from '../core/types';
export function graduationGate(b: InkBrush) {
  const c = b.c;
  wash(c, 944, 388, 390, 263, 'rgba(127,133,119,.28)', 'rgba(127,133,119,0)');
  b.shape(
    [
      [635, 155],
      [1176, 142],
      [1218, 570],
      [586, 603],
    ],
    '#666c61',
    41,
    3,
  );
  b.shape(
    [
      [656, 176],
      [1157, 162],
      [1186, 548],
      [610, 577],
    ],
    T.deep,
    5,
  );
  b.shape(
    [
      [663, 184],
      [898, 178],
      [899, 555],
      [625, 572],
    ],
    '#343934',
    42,
  );
  b.shape(
    [
      [910, 178],
      [1149, 173],
      [1171, 542],
      [911, 555],
    ],
    '#2c302c',
    59,
  );
  for (let i = 0; i < 32; i++) {
    const x = 647 + i * 16;
    b.dry(x, 200, x - 8, 541, 4, 'rgba(139,146,132,.20)', i, 5);
  }
  b.line(905, 178, 905, 556, 3, T.paper, 8);
  for (const x of [878, 934]) b.line(x, 360, x, 427, 6, '#9b9f90');
  b.rect(820, 194, 171, 34, '#171b18', 8);
  b.text('06.20', 905, 212, 20, T.paper, 'center', 500, T.mono);
  for (let i = 0; i < 6; i++)
    b.dry(600 - i * 23, 585 + i * 8, 1195 + i * 16, 554 + i * 8, 8, '#8b9181', i, 10);
  b.shape(
    [
      [905, 556],
      [908, 555],
      [1023, 636],
      [789, 647],
    ],
    'rgba(233,229,211,.7)',
    9,
  );
}
export class FinaleGraduationScene extends BaseScene {
  private id?: EndingId;
  private actions?: HTMLElement;
  private previewMode = false;
  get caption() {
    return this.id
      ? endingById(this.id)
          .poem.map((x) => x.trim())
          .join('\n')
      : '06.20　离校最后一天';
  }
  get group() {
    return this.id ?? 'graduation';
  }
  enter() {
    this.set('graduation-door', '推开六月的黑门，看看这四年把你带到了哪里');
    this.app.juice.cursor.mode = 'GRAB';
  }
  private reveal(id: EndingId, preview = false) {
    this.previewMode = preview;
    this.id = id;
    this.s.resolvedEnding = id;
    this.app.canvas.dataset.ending = id;
    this.app.compositor.clear();
    if (!preview) {
      const e = endingById(id);
      remember(
        this.s,
        '毕业 · ' + e.name,
        'ending',
        id === 'E08' || id === 'E11' ? -0.18 : id === 'E07' ? 0.95 : 0.55,
      );
      if (!this.app.storage.data.unlockedEndings.includes(id))
        this.app.storage.data.unlockedEndings.push(id);
      this.app.storage.save();
    }
    this.app.audio.ending?.(id);
    this.app.sync();
    this.app.juice.cursor.mode = 'DEFAULT';
    this.set(
      'ending',
      preview ? '结局试阅 · 可预览本页人生长卷' : '这一页已经落款，四年的来路都在长卷里',
    );
  }
  preview(id: EndingId) {
    this.actions?.remove();
    this.actions = undefined;
    this.reveal(id, true);
  }
  private open() {
    if (this.phase !== 'graduation-door') return;
    const id = evaluateEnding(this.s);
    this.app.audio.sfx('doorSlide');
    this.app.audio.sfx('metroChime');
    this.app.transition.start('door-open', () => this.reveal(id));
  }
  input(e: Gesture) {
    if (
      e.kind === 'wheel' ||
      (e.kind === 'key' && e.key === 'Enter') ||
      (e.kind === 'down' && e.x > 535 && e.x < 1260 && e.y > 140 && e.y < 680)
    )
      this.open();
  }
  update() {
    if (this.phase === 'ending' && this.time >= 1.45 && !this.actions) {
      const bar = document.createElement('nav');
      bar.className = 'ending-actions';
      bar.setAttribute('aria-label', '毕业纪念');
      for (const [id, title] of [
        ['scroll', '生成人生水墨长卷'],
        ['album', '命运图谱 · 回溯'],
        ['first', '从大一重来'],
      ]) {
        const btn = document.createElement('button');
        btn.textContent = title;
        btn.dataset.action = id;
        btn.onclick = () => this.app.action(id);
        bar.append(btn);
      }
      document.getElementById('exhibit')!.append(bar);
      this.actions = bar;
    }
  }
  exit() {
    this.actions?.remove();
    delete this.app.canvas.dataset.ending;
  }
  draw(b: InkBrush) {
    if (!this.id) {
      heading(b, '终 章', '毕业那道门', '六月二十日 · 离校最后一天', 119, 237, 59);
      b.dry(131, 433, 425, 425, 4, '#a2a598', 8);
      paperLabel(b, '推开毕业黑门', 898, 626, 190, true);
      return;
    }
    const e = endingById(this.id),
      c = b.c;
    endingMotion(b, this.id, this.age);
    b.text(
      this.previewMode ? '命 运 图 谱　·　试 阅' : '四 年 之 后　·　毕 业 题 记',
      105,
      182,
      15,
      T.red,
      'left',
      600,
    );
    b.text(e.name, 104, 251, e.name.length > 8 ? 37 : 52, T.deep, 'left', 650);
    b.line(105, 299, 498, 299, 1, T.wash, 8);
    e.poem.forEach((line, i) => {
      c.save();
      c.globalAlpha = clamp((this.time - i * 0.48) / 0.55);
      const clean = line.trim(),
        sz = Math.min(20, 422 / Math.max(1, Array.from(clean).length));
      b.text(clean, 106, 348 + i * 47, sz, T.mid, 'left');
      c.restore();
    });
    b.stamp(e.seal, 150, 573, 65, -0.055);
    b.text(this.s.scrollSerial, 200, 581, 13, T.wash, 'left', 400, T.mono);
    b.text(e.id + '　／　12', 1220, 630, 13, T.wash, 'center', 400, T.mono);
  }
}
