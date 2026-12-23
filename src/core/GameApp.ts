import {
  newState,
  type ActId,
  type TrackId,
  type YearSnapshot,
  type TransitionType,
} from './types';
import { Storage } from './Storage';
import { InputManager, type Gesture } from './InputManager';
import { SceneManager, type SceneFactory } from './SceneManager';
import { TransitionManager } from './TransitionManager';
import { InkBrush, surface, wash } from '../ink/InkBrush';
import { PaperTexture } from '../ink/PaperTexture';
import { DeckleFrame } from '../ink/DeckleFrame';
import { LayerCompositor } from '../engine/LayerCompositor';
import { AssetManifest } from '../engine/AssetManifest';
import { JuiceSystem } from '../engine/JuiceSystem';
import { HUDController } from '../ui/HUDController';
export interface SoundPort {
  unlock(): void;
  profile(act: ActId, track: TrackId): void;
  mute(value: boolean): void;
  sfx(name: string, p?: number): void;
  cut(hz: number, duration?: number): void;
  silent(value: boolean): void;
  update(dt: number): void;
  ending?(id: string): void;
}
export interface OpportunityPort {
  readonly caption: string;
  offer(): void;
  active: boolean;
  input(e: Gesture): boolean;
  update(dt: number): void;
  draw(b: InkBrush): void;
  clear(): void;
}
export class GameApp {
  canvas = document.getElementById('book') as HTMLCanvasElement;
  ctx = this.canvas.getContext('2d')!;
  state = newState();
  snapshots = new Map<ActId, YearSnapshot>();
  storage = new Storage();
  juice = new JuiceSystem();
  transition = new TransitionManager();
  manager: SceneManager;
  hud: HUDController;
  input: InputManager;
  compositor: LayerCompositor;
  paper = PaperTexture();
  frame = DeckleFrame();
  private fatigueWash = (() => {
    const a = surface(),
      c = a.getContext('2d')!;
    for (const x of [0, 1440])
      for (const y of [0, 810]) wash(c, x, y, 580, 310, 'rgba(15,16,18,.64)', 'rgba(15,16,18,0)');
    return a;
  })();
  time = 0;
  paused = false;
  opps?: OpportunityPort;
  action: (id: string) => void = () => {};
  private portrait = matchMedia('(max-width:650px) and (orientation:portrait)');
  private last = 0;
  private nx = 0;
  private ny = 0;
  constructor(
    manifest: AssetManifest,
    scenes: SceneFactory[],
    public audio: SoundPort,
  ) {
    this.compositor = new LayerCompositor(manifest);
    this.manager = new SceneManager(this, scenes);
    this.hud = new HUDController((id) => this.command(id));
    this.input = new InputManager(
      this.canvas,
      (e) => this.handle(e),
      () => this.audio.unlock(),
    );
    this.audio.mute(this.storage.data.muted);
    this.enter(0);
    new ResizeObserver(() => this.resize()).observe(this.canvas);
    window.addEventListener('resize', () => this.resize());
    this.resize();
    requestAnimationFrame(this.loop);
  }
  resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(1440 * d),
      h = Math.round(810 * d);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }
  private command(id: string) {
    this.audio.unlock();
    if (id === 'sound') {
      this.storage.data.muted = !this.storage.data.muted;
      this.audio.mute(this.storage.data.muted);
      this.storage.save();
      this.sync();
    } else if (id === 'full') {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen?.().catch(() => {});
    } else this.action(id);
  }
  sync() {
    this.canvas.dataset.track = this.state.currentTrack;
    this.hud.sync(this.state, this.storage.data.unlockedEndings.length, this.storage.data.muted);
  }
  enter(act: ActId) {
    this.opps?.clear();
    this.compositor.clear();
    this.juice.pool.clear();
    this.juice.cursor.mode = 'DEFAULT';
    this.state.currentAct = act;
    this.canvas.dataset.act = String(act);
    if (act > 0 && act < 5)
      this.snapshots.set(act, {
        act,
        savedAtTimestamp: Date.now(),
        stateCopy: structuredClone(this.state),
      });
    this.audio.silent(false);
    this.audio.profile(act, this.state.currentTrack);
    this.manager.enter(act);
    this.sync();
  }
  go(act: ActId, k: TransitionType = 'fade-black') {
    this.transition.start(k, () => this.enter(act));
  }
  restart() {
    this.transition.start('fade-black', () => {
      this.state = newState();
      this.snapshots.clear();
      this.enter(0);
    });
  }
  rewind(act: ActId) {
    const snap = this.snapshots.get(act);
    if (!snap) return;
    this.transition.start('fade-black', () => {
      this.state = structuredClone(snap.stateCopy);
      for (const year of this.snapshots.keys()) if (year > act) this.snapshots.delete(year);
      this.enter(act);
    });
  }
  private handle(e: Gesture) {
    if (this.paused || this.transition.active) return;
    if (this.opps?.input(e)) return;
    this.manager.current.input(e);
  }
  private loop = (stamp: number) => {
    const dt = Math.max(0, Math.min(0.08, (stamp - (this.last || stamp)) / 1000));
    this.last = stamp;
    if (!this.paused) {
      this.time += dt;
      this.input.update(dt);
      this.audio.update(dt);
      this.juice.shake.update(dt, this.time);
      this.juice.pool.update(dt);
      this.juice.cursor.update(this.input, this.juice.pool);
      const freeze = this.juice.stop.remaining > 0;
      this.juice.stop.remaining = Math.max(0, this.juice.stop.remaining - dt);
      if (this.transition.active) this.transition.update(dt);
      else if (!freeze) {
        this.manager.current.step(dt);
        this.opps?.update(dt);
      }
    }
    this.draw();
    requestAnimationFrame(this.loop);
  };
  draw() {
    const c = this.ctx,
      s = this.manager.current,
      d = this.canvas.width / 1440;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(this.paper, 0, 0);
    if (this.portrait.matches) this.hud.reading(this.opps?.caption || s.caption);
    const b = new InkBrush(c, Math.floor(this.time * 7));
    this.nx += (this.input.nx - this.nx) * 0.075;
    this.ny += (this.input.ny - this.ny) * 0.075;
    const sh = this.juice.shake;
    c.save();
    c.translate(720 + sh.x, 405 + sh.y);
    c.rotate(sh.rot);
    c.translate(-720, -405);
    this.compositor.render(
      c,
      s.group,
      this.state,
      this.nx,
      this.ny,
      s.zoom,
      sh.x * 0.21,
      sh.y * 0.21,
      this.time,
    );
    if (this.state.currentAct > 0 && this.state.currentAct < 4 && this.state.stats.fatigue > 25) {
      c.save();
      c.globalAlpha = Math.min(0.66, (this.state.stats.fatigue - 25) / 100);
      c.drawImage(this.fatigueWash, 0, 0);
      c.restore();
    }
    s.draw(b);
    this.juice.pool.draw(b);
    this.opps?.draw(b);
    c.restore();
    this.transition.draw(b);
    c.drawImage(this.frame, 0, 0);
    if (!this.paused) this.juice.cursor.draw(b, this.input);
  }
}
