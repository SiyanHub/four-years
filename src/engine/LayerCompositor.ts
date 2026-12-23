import { InkBrush, surface, type Ctx } from '../ink/InkBrush';
import { AssetManifest } from './AssetManifest';
import type { GameState } from '../core/types';
export class LayerCompositor {
  private cache = new Map<string, HTMLCanvasElement>();
  constructor(public manifest: AssetManifest) {}
  clear() {
    this.cache.clear();
  }
  render(
    c: Ctx,
    key: string,
    state: GameState,
    nx: number,
    ny: number,
    dolly: number,
    sx: number,
    sy: number,
    time: number,
  ) {
    for (const l of this.manifest.groups.get(key) ?? []) {
      const fg = l.plane === 'fg-silhouette' || l.plane === 'fx-mask',
        z =
          1 +
          (dolly - 1) *
            (key === 'prologue'
              ? l.plane === 'far-bg'
                ? 0.15
                : l.plane === 'mid'
                  ? 1.1
                  : fg
                    ? 2.2
                    : 1.65
              : l.plane === 'far-bg'
                ? 0.25
                : l.plane === 'mid'
                  ? 0.65
                  : fg
                    ? 1.45
                    : 1),
        pivot = key === 'prologue' ? 920 : 720;
      c.save();
      c.translate(
        pivot - nx * l.parallaxStrength + sx * (fg ? 1.3 : 0.7),
        405 - ny * l.parallaxStrength * 0.55 + sy + Math.sin(time * 0.8) * (l.floatAmpY ?? 0),
      );
      c.scale(z, z);
      c.translate(-pivot, -405);
      const img = this.manifest.slots.get(l.id)?.image;
      if (img) {
        c.globalCompositeOperation = l.blendMode;
        c.drawImage(img, l.baseX ?? 0, l.baseY ?? 0, l.width ?? 1440, l.height ?? 810);
      } else {
        const id = key + '/' + l.id;
        let a = this.cache.get(id);
        if (!a) {
          a = surface();
          l.fallbackDraw(new InkBrush(a.getContext('2d')!), state);
          this.cache.set(id, a);
        }
        c.drawImage(a, 0, 0);
      }
      c.restore();
    }
  }
}
