import type { GameState } from '../core/types';
import type { InkBrush } from '../ink/InkBrush';
export type DepthPlane = 'far-bg' | 'mid' | 'hero' | 'fg-silhouette' | 'fx-mask';
export type LayerDraw = (b: InkBrush, state: GameState) => void;
export interface ParallaxLayerSpec {
  id: string;
  src: string;
  plane: DepthPlane;
  parallaxStrength: number;
  blendMode: GlobalCompositeOperation;
  fallbackDraw: LayerDraw;
  floatAmpY?: number;
  baseX?: number;
  baseY?: number;
  width?: number;
  height?: number;
}
interface Slot {
  status: 'ready' | 'loading' | 'missing';
  image?: HTMLImageElement;
}
const available = import.meta.glob('/public/assets/layers/**/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
export class AssetManifest {
  slots = new Map<string, Slot>();
  groups = new Map<string, ParallaxLayerSpec[]>();
  private specs = new Map<string, ParallaxLayerSpec>();
  define(group: string, specs: ParallaxLayerSpec[]) {
    this.groups.set(group, specs);
    for (const l of specs) {
      this.specs.set(l.id, l);
      this.load(l);
    }
  }
  paintObject(id: string, b: InkBrush, state: GameState, box: [number, number, number, number]) {
    const spec = this.specs.get(id);
    if (!spec) return;
    const image = this.slots.get(id)?.image;
    if (image) {
      b.c.save();
      b.c.globalCompositeOperation = spec.blendMode;
      b.c.drawImage(image, ...box);
      b.c.restore();
    } else spec.fallbackDraw(b, state);
  }
  private load(s: ParallaxLayerSpec) {
    if (this.slots.has(s.id)) return;
    const slot: Slot = { status: 'missing' };
    this.slots.set(s.id, slot);
    const url = available['/public' + s.src];
    if (!url) return;
    slot.status = 'loading';
    const img = new Image();
    img.onload = () => {
      slot.image = img;
      slot.status = 'ready';
    };
    img.onerror = () => {
      slot.status = 'missing';
    };
    img.src = url;
  }
}
const strength: Record<DepthPlane, number> = {
  'far-bg': 14,
  mid: 34,
  hero: 61,
  'fg-silhouette': 94,
  'fx-mask': 102,
};
export function layer(
  id: string,
  plane: DepthPlane,
  fallbackDraw: LayerDraw,
  extra: Partial<ParallaxLayerSpec> = {},
): ParallaxLayerSpec {
  return {
    id,
    plane,
    src: '/assets/layers/' + id + '.png',
    blendMode: plane === 'fg-silhouette' ? 'source-over' : 'multiply',
    parallaxStrength: strength[plane],
    fallbackDraw,
    ...extra,
  };
}
