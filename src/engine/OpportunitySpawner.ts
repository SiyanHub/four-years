import type { GameApp, OpportunityPort } from '../core/GameApp';
import type { Gesture } from '../core/InputManager';
import { changeStats, remember, clamp, type OpportunityId, type Point } from '../core/types';
import { opportunities, type Opportunity } from '../story/opportunities';
import { InkBrush, wash } from '../ink/InkBrush';
import { note } from '../ink/ScenePaper';
import { T } from '../story/theme';
export class OpportunitySpawner implements OpportunityPort {
  current?: Opportunity;
  private age = 0;
  private toast = 0;
  private message = '';
  private caughtAt: Point = [720, 405];
  private caughtLabel = '';
  private carried?: { start: Point; at: Point };
  private rounds = new Map<string, number>();
  constructor(private app: GameApp) {}
  get caption() {
    return this.current ? '机遇 · ' + this.current.label : this.toast > 0 ? this.message : '';
  }
  get active() {
    return !!this.current || this.toast > 0;
  }
  clear() {
    this.carried = undefined;
    this.current = undefined;
    this.toast = 0;
    delete this.app.canvas.dataset.opportunity;
  }
  offer() {
    if (this.active) return;
    const s = this.app.state,
      pool = opportunities.filter(
        (o) =>
          o.act === s.currentAct &&
          (!o.tracks.length || o.tracks.includes(s.currentTrack)) &&
          !s.caughtOpportunities.includes(o.id) &&
          !s.missedOpportunities.includes(o.id),
      );
    if (!pool.length) return;
    const key = s.currentAct + '-' + s.currentTrack;
    let turn = this.rounds.get(key);
    if (turn === undefined) {
      const matches = pool
        .map((o, i) => ({ o, i }))
        .filter(({ o }) => ['OPP_04', 'OPP_09', 'OPP_11'].includes(o.id));
      turn =
        s.stats.connection >= 38 && matches.length && Math.random() < 0.28
          ? matches[Math.floor(Math.random() * matches.length)].i
          : Math.floor(Math.random() * pool.length);
    }
    this.rounds.set(key, turn + 1);
    this.show(pool[turn % pool.length]);
  }
  force(id: OpportunityId) {
    const item = opportunities.find((x) => x.id === id);
    if (item) this.show(item);
  }
  private show(o: Opportunity) {
    this.clear();
    this.age = 0;
    this.current = o;
    this.app.canvas.dataset.opportunity = o.id;
    this.app.audio.sfx('opportunityPing');
  }
  private finish(caught: boolean, position?: Point) {
    const o = this.current;
    if (!o) return;
    const s = this.app.state,
      list = caught ? s.caughtOpportunities : s.missedOpportunities;
    if (!s.caughtOpportunities.includes(o.id) && !s.missedOpportunities.includes(o.id)) {
      list.push(o.id);
      if (caught) {
        changeStats(s, o.stats);
        s.flags[o.flag] = true;
      }
      remember(
        s,
        o.label,
        caught ? 'opportunity_caught' : 'opportunity_missed',
        caught ? 0.48 : -0.18,
      );
    }
    if (!this.app.storage.data.discoveredOpportunities.includes(o.id)) {
      this.app.storage.data.discoveredOpportunities.push(o.id);
      this.app.storage.save();
    }
    this.caughtAt = position ?? this.pos(o);
    this.current = undefined;
    this.carried = undefined;
    delete this.app.canvas.dataset.opportunity;
    if (caught) {
      this.toast = 1.8;
      this.message = o.story;
      this.caughtLabel = o.label;
      this.app.audio.sfx('opportunityCatch');
      this.app.juice.pool.spawn('vermilionSpark', this.caughtAt[0], this.caughtAt[1], 12, T.red);
    }
  }
  update(dt: number) {
    this.age += dt;
    this.toast = Math.max(0, this.toast - dt);
    if (this.current && this.age >= this.current.seconds) this.finish(false);
  }
  private pos(o: Opportunity): Point {
    if (this.carried) return this.carried.at;
    if (o.kind === 'slip')
      return [1480 - (1580 * this.age) / o.seconds, 293 + Math.sin(this.age * 3.1) * 32];
    return o.kind === 'door' ? [244, 421] : [1085, 546];
  }
  input(e: Gesture) {
    const o = this.current;
    if (!o) return false;
    const [x, y] = this.pos(o),
      within =
        Math.abs(e.x - x) < (o.kind === 'slip' ? 187 : o.kind === 'door' ? 100 : 154) &&
        Math.abs(e.y - y) < (o.kind === 'door' ? 105 : 53);
    if (this.carried) {
      if (e.kind === 'move') this.carried.at = [e.x, e.y];
      if (e.kind === 'up') {
        const tap = Math.hypot(e.x - this.carried.start[0], e.y - this.carried.start[1]) < 28,
          near = Math.hypot(e.x - 720, e.y - 500) < 175;
        this.carried = undefined;
        if (tap || near) this.finish(true, [e.x, e.y]);
      }
      return true;
    }
    if (o.kind === 'slip' && within && e.kind === 'down') {
      this.carried = { start: [e.x, e.y], at: [e.x, e.y] };
      return true;
    }
    if (within && (e.kind === 'down' || (o.kind === 'phone' && e.kind === 'move'))) {
      this.finish(true);
      return true;
    }
    return false;
  }
  draw(b: InkBrush) {
    if (this.toast > 0) {
      const u = clamp((1.8 - this.toast) / 0.62);
      if (u < 1) {
        const c = b.c,
          ease = u * u * (3 - 2 * u);
        const x = this.caughtAt[0] + (1292 - this.caughtAt[0]) * ease,
          y = this.caughtAt[1] + (82 - this.caughtAt[1]) * ease - 44 * Math.sin(u * Math.PI);
        c.save();
        c.translate(x, y);
        c.rotate(-0.1 * Math.sin(u * Math.PI));
        const z = (1 - u) * (1 + 0.26 * Math.sin(u * Math.PI));
        c.scale(z, z);
        wash(c, 0, 0, 188, 79, 'rgba(200,52,42,.18)', 'rgba(200,52,42,0)');
        b.rect(-133, -22, 266, 44, T.paper, 8, T.red);
        b.text(this.caughtLabel, 0, 1, 16, T.red);
        c.restore();
      }
      note(b, this.message, 720, 645);
      return;
    }
    const o = this.current;
    if (!o) return;
    const c = b.c,
      [x, y] = this.pos(o);
    c.save();
    c.translate(x, y);
    const glow = 0.12 + 0.07 * Math.sin(this.age * 6);
    wash(c, 0, 0, 205, 83, 'rgba(200,52,42,' + glow + ')', 'rgba(200,52,42,0)');
    if (o.kind === 'slip') {
      c.rotate(Math.sin(this.age * 2.1) * 0.13);
      b.rect(-153, -29, 306, 58, T.paper, 52, T.red);
      b.line(-146, -21, -146, 20, 4, T.red);
      b.text(o.label, 3, 1, 19, T.deep);
      b.splatter(143, 26, 13, 18, T.red, 3);
    } else if (o.kind === 'door') {
      const width =
        20 + Math.sin(this.age * 3) * 6 + (Math.abs(this.app.input.x - x) < 110 ? 10 : 0);
      b.shape(
        [
          [-37, -86],
          [39, -87],
          [39, 82],
          [-37, 86],
        ],
        T.deep,
      );
      b.shape(
        [
          [-27, -79],
          [-27 + width, -65],
          [-27 + width, 65],
          [-27, 78],
        ],
        T.paper,
      );
      b.line(40, -87, 40, 83, 5, T.red);
      b.dot(-15, 19, 3, 3, T.red);
      note(b, o.label, 0, 107);
    } else {
      for (let j = 0; j < 3; j++) {
        const r = 17 + ((this.age * 31 + j * 11) % 33);
        c.save();
        c.globalAlpha = clamp(1 - r / 60);
        c.beginPath();
        c.arc(0, 0, r, 0, 6.283);
        c.strokeStyle = T.red;
        c.stroke();
        c.restore();
      }
      c.rotate(Math.sin(this.age * 29) * 0.09);
      b.curve([-25, -10], [0, 22], [23, 1], 7, T.deep);
      b.dot(-23, -12, 8, 6, T.deep);
      b.dot(22, -1, 7, 8, T.deep);
      note(b, o.label, 0, 60);
    }
    c.restore();
  }
}
