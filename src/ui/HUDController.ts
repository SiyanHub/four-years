import { actNames, tracks, years } from '../story/theme';
import type { GameState } from '../core/types';
export class HUDController {
  root = document.getElementById('chrome')!;
  private sceneName: HTMLElement;
  private seal: HTMLElement;
  private promptEl: HTMLElement;
  private readingEl: HTMLElement;
  private album: HTMLButtonElement;
  private sound: HTMLButtonElement;
  constructor(actions: (a: string) => void) {
    this.root.innerHTML =
      '<header class="mast"><div class="brand"><span class="mini-seal" aria-hidden="true">四<br>年</span><span class="mast-title">四年</span><span class="english">THE FOUR YEARS</span></div><div class="chapter"><span id="where"></span><span id="track"></span></div></header><nav class="rail" aria-label="学年进度">' +
      ['序', '一', '二', '三', '四', '终'].map((x) => '<i>' + x + '</i>').join('') +
      '</nav><nav class="controls" aria-label="绘本工具"><button data-action="sound"></button><button data-action="full">全屏</button><button data-action="album"></button><button data-action="restart">重玩</button></nav><div class="prompt" aria-live="polite"></div><div class="reading" aria-live="off"></div>';
    this.sceneName = this.root.querySelector('#where')!;
    this.seal = this.root.querySelector('#track')!;
    this.promptEl = this.root.querySelector('.prompt')!;
    this.readingEl = this.root.querySelector('.reading')!;
    this.album = this.root.querySelector('[data-action=album]')!;
    this.sound = this.root.querySelector('[data-action=sound]')!;
    this.root
      .querySelectorAll<HTMLButtonElement>('button')
      .forEach((btn) => (btn.onclick = () => actions(btn.dataset.action!)));
  }
  sync(s: GameState, count: number, muted: boolean) {
    this.sceneName.textContent = years[s.currentAct] + ' · ' + actNames[s.currentAct];
    this.seal.textContent = tracks[s.currentTrack];
    this.album.textContent = '命运图谱 ' + count + '/12';
    this.sound.textContent = muted ? '声音 关' : '声音 开';
    Array.from(this.root.querySelectorAll('.rail i')).forEach((e, i) => {
      e.classList.toggle('active', i === s.currentAct);
      e.classList.toggle('past', i < s.currentAct);
    });
  }
  reading(s: string) {
    if (this.readingEl.textContent !== s) this.readingEl.textContent = s;
  }
  prompt(s: string) {
    if (this.promptEl.textContent !== s) this.promptEl.textContent = s;
  }
}
