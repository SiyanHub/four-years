import type { GameApp } from '../core/GameApp';
import type { Gesture } from '../core/InputManager';
import type { InkBrush } from '../ink/InkBrush';
export abstract class BaseScene {
  phase = '';
  age = 0;
  time = 0;
  zoom = 1;
  constructor(public app: GameApp) {}
  get caption() {
    return '';
  }
  get s() {
    return this.app.state;
  }
  abstract enter(): void;
  abstract get group(): string;
  abstract draw(b: InkBrush): void;
  set(phase: string, prompt: string) {
    this.phase = phase;
    this.time = 0;
    this.app.canvas.dataset.phase = phase;
    this.app.hud.prompt(prompt);
  }
  step(dt: number) {
    this.age += dt;
    this.time += dt;
    this.update(dt);
  }
  update(_dt: number) {}
  input(_e: Gesture) {}
  exit() {}
}
