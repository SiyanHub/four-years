import type { GameApp } from '../core/GameApp';
import type { ActId } from '../core/types';
import { ModalShell, action, node } from './ModalShell';
import { endings } from '../story/endings';
import { opportunities } from '../story/opportunities';
import { years } from '../story/theme';
export class FateCodexModal {
  constructor(
    private g: GameApp,
    private shell: ModalShell,
  ) {}
  open(tab = '结局') {
    const g = this.g,
      body = this.shell.open('命运图谱', 'album');
    body.append(node('h3', '本局学年 · 回到那一年的开头'));
    const ribbon = node('div', '', 'year-nodes');
    for (const n of [1, 2, 3, 4] as ActId[]) {
      const b = action(years[n], () => {
        this.shell.close();
        g.rewind(n);
      });
      b.dataset.rewind = String(n);
      b.disabled = !g.snapshots.has(n);
      ribbon.append(b);
    }
    body.append(ribbon);
    const tabs = node('nav', '', 'codex-tabs');
    for (const name of ['结局', '机遇', '本局足迹']) {
      const b = action(
        name +
          (name === '结局'
            ? '　' + g.storage.data.unlockedEndings.length + '/12'
            : name === '机遇'
              ? '　' + g.storage.data.discoveredOpportunities.length + '/12'
              : ''),
        () => this.open(name),
      );
      b.ariaPressed = String(name === tab);
      tabs.append(b);
    }
    body.append(tabs);
    if (tab === '结局') {
      const groups = [
        ['书山与窄门', ['E01', 'E02', 'E03']],
        ['走进真实世界', ['E04', 'E05', 'E06']],
        ['逆风与热爱', ['E07', 'E08', 'E09']],
        ['日子还有别处', ['E10', 'E11', 'E12']],
      ] as const;
      for (const [name, ids] of groups) {
        const branch = node('section', '', 'codex-branch');
        branch.append(node('h3', name));
        const leaves = node('div', '', 'leaves');
        for (const id of ids) {
          const e = endings.find((x) => x.id === id)!,
            unlocked = g.storage.data.unlockedEndings.includes(id);
          const leaf = action(
            '',
            () => {
              const detail = leaf.querySelector('p')!;
              detail.hidden = !detail.hidden;
              leaf.setAttribute('aria-expanded', String(!detail.hidden));
            },
            'leaf',
          );
          leaf.append(node('small', id), node('strong', unlocked ? e.name : '未题名'));
          const p = node('p', unlocked ? e.poem.join(' ') : e.hint);
          p.hidden = true;
          leaf.ariaExpanded = 'false';
          if (unlocked) leaf.classList.add('unlocked');
          leaf.append(p);
          leaves.append(leaf);
        }
        branch.append(leaves);
        body.append(branch);
      }
    } else if (tab === '机遇') {
      const list = node('div', '', 'album-opps');
      for (const o of opportunities) {
        const seen = g.storage.data.discoveredOpportunities.includes(o.id);
        const item = node('article');
        item.append(
          node('small', years[o.act] + '　' + o.id),
          node('strong', seen ? o.label : '未曾相遇'),
          node(
            'p',
            g.state.caughtOpportunities.includes(o.id)
              ? o.story
              : g.state.missedOpportunities.includes(o.id)
                ? o.regret
                : seen
                  ? '曾在另一段旅程中出现。'
                  : '留意画面边缘的一点朱砂。',
          ),
        );
        list.append(item);
      }
      body.append(list);
    } else {
      const log = node('ol', '', 'events');
      for (const e of g.state.timeline) {
        const prefix =
          e.kind === 'opportunity_caught'
            ? '接住 · '
            : e.kind === 'opportunity_missed'
              ? '擦肩 · '
              : '';
        const li = node('li', years[e.act] + '　' + prefix + e.label);
        li.dataset.kind = e.kind;
        log.append(li);
      }
      if (!log.childElementCount) log.append(node('li', '新的学年，还在前方。'));
      body.append(log);
    }
  }
}
