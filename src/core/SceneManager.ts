import type { ActId } from './types';
import type { BaseScene } from '../scenes/BaseScene';
import type { GameApp } from './GameApp';
export type SceneFactory = new (app: GameApp) => BaseScene;
export class SceneManager {
  current!: BaseScene;
  constructor(
    private app: GameApp,
    private scenes: SceneFactory[],
  ) {}
  enter(act: ActId) {
    this.current?.exit();
    this.current = new this.scenes[act](this.app);
    this.current.enter();
  }
}
