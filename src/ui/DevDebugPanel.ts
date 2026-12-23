import type { GameApp } from '../core/GameApp';
import { newState, type ActId, type TrackId, type LifeStats } from '../core/types';
import { ModalShell, node, action } from './ModalShell';
import { opportunities } from '../story/opportunities';
import { endings } from '../story/endings';
import { years, tracks } from '../story/theme';
import type { OpportunitySpawner } from '../engine/OpportunitySpawner';
import { FinaleGraduationScene } from '../scenes/FinaleGraduationScene';
import { Year2SophomoreScene } from '../scenes/Year2SophomoreScene';
import { Year3JuniorScene } from '../scenes/Year3JuniorScene';
import { Year1FreshmanScene } from '../scenes/Year1FreshmanScene';
function select<T extends string>(values: [T, string][]) {
  const s = node('select');
  for (const [key, label] of values) {
    const opt = node('option', label);
    opt.value = key;
    s.append(opt);
  }
  return s;
}
export class DevDebugPanel {
  constructor(
    private g: GameApp,
    private shell: ModalShell,
    private opps: OpportunitySpawner,
  ) {
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyD') {
        e.preventDefault();
        if (this.shell.element.open && this.shell.element.dataset.kind === 'debug')
          this.shell.close();
        else this.open();
      }
    });
  }
  private jump(act: ActId, track: TrackId, ordeal = false) {
    const g = this.g;
    this.shell.close();
    g.transition.active = false;
    g.state = newState();
    g.snapshots.clear();
    g.state.initialTrack = track === 'AWAKENED' ? 'GAMING' : track;
    g.state.currentTrack = track;
    if (track === 'AWAKENED') g.state.awakenedAtAct = 2;
    if (act === 0 || act === 1) g.state.initialTrack = g.state.currentTrack = 'UNDECIDED';
    g.enter(act);
    const scene = g.manager.current;
    if (scene instanceof Year1FreshmanScene)
      scene.jumpTrack(track === 'AWAKENED' ? 'GAMING' : track);
    if (scene instanceof Year2SophomoreScene && (ordeal || track === 'AWAKENED'))
      scene.startOrdeal();
    if (scene instanceof Year3JuniorScene && ordeal) scene.startOrdeal();
  }
  open() {
    const g = this.g,
      s = g.state,
      b = this.shell.open('开发者分支测试台', 'debug');
    b.append(
      node(
        'p',
        years[s.currentAct] +
          ' · ' +
          tracks[s.currentTrack] +
          '　觉醒学年 ' +
          (s.awakenedAtAct ?? '—') +
          '　场景 ' +
          g.manager.current.phase,
      ),
    );
    const stats = node('div', '', 'stats');
    for (const [key, value] of Object.entries(s.stats)) {
      const label = node('label', key + ' '),
        v = node('output', String(value)),
        slider = node('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(value);
      slider.oninput = () => {
        s.stats[key as keyof LifeStats] = Number(slider.value);
        v.value = slider.value;
      };
      label.append(slider, v);
      stats.append(label);
    }
    b.append(
      stats,
      node(
        'p',
        '已抓住 ' +
          (s.caughtOpportunities.join('、') || '—') +
          '　错过 ' +
          (s.missedOpportunities.join('、') || '—'),
      ),
    );
    const row = node('div', '', 'debug-row'),
      acts = select(years.map((v, i) => [String(i), v])),
      routes = select(
        (['GAMING', 'ACADEMIC', 'STARTUP', 'AWAKENED'] as TrackId[]).map((k) => [k, tracks[k]]),
      );
    acts.value = String(s.currentAct);
    acts.ariaLabel = '学年';
    routes.ariaLabel = '轨道';
    row.append(
      acts,
      routes,
      action('跳转', () => this.jump(Number(acts.value) as ActId, routes.value as TrackId)),
      action('断电夜', () => this.jump(2, 'GAMING', true)),
      action('最后一年通牒', () => this.jump(3, 'GAMING', true)),
    );
    b.append(node('h3', '学年与试炼'), row);
    const chooser = select(opportunities.map((o) => [o.id, o.id + '　' + o.label]));
    chooser.ariaLabel = '机遇';
    b.append(
      node('h3', '投放机遇'),
      chooser,
      action('立刻投放', () => {
        this.shell.close();
        this.opps.force(chooser.value as (typeof opportunities)[number]['id']);
      }),
    );
    const grid = node('div', '', 'debug-endings');
    for (const e of endings)
      grid.append(
        action(e.id + ' ' + e.name, () => {
          this.shell.close();
          g.transition.active = false;
          g.enter(5);
          (g.manager.current as FinaleGraduationScene).preview(e.id);
        }),
      );
    b.append(node('h3', '结局试阅'), grid);
    const assets = node('details'),
      slots = [...g.compositor.manifest.slots],
      ready = slots.filter(([, x]) => x.status === 'ready').length;
    assets.append(
      node('summary', '图层　PNG ' + ready + ' / ' + slots.length),
      node(
        'pre',
        slots
          .map(
            ([id, a]) =>
              id +
              '　' +
              (a.status === 'ready'
                ? 'PNG Ready'
                : a.status === 'loading'
                  ? 'Loading'
                  : 'Procedural Fallback'),
          )
          .join('\n'),
      ),
    );
    b.append(assets);
  }
}
