import { T } from '../story/theme';
import { hash2D, smoothValueNoise2D } from './SeededNoise';
const palette = new Map<string, string>(),
  swatches = new Map<string, CanvasPattern>();
const color = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const deep = color(T.deep),
  mist = color(T.wash),
  paper = color(T.paper);
const blend = (a: number[], b: number[], w: number) =>
  a.map((v, i) => Math.round(v * (1 - w) + b[i] * w));
const hex = (rgb: number[]) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
export function pigment(s: string | CanvasGradient | CanvasPattern) {
  if (typeof s !== 'string' || !/^#[\da-f]{6}$/i.test(s)) return s;
  let out = palette.get(s);
  if (out) return out;
  const [r, g, b] = color(s);
  if (Object.values(T).includes(s) || (r > g * 1.15 && g > b * 1.14) || b > r * 1.12) {
    out = s;
  } else {
    const l = r * 0.27 + g * 0.58 + b * 0.15,
      u = Math.max(0, Math.min(1, (l - 16) / 224));
    out = hex(u < 0.42 ? blend(deep, mist, u / 0.42) : blend(mist, paper, (u - 0.42) / 0.58));
  }
  palette.set(s, out);
  return out;
}
let grain: Float32Array | undefined;
function inkGrain() {
  if (grain) return grain;
  const w = 192;
  grain = new Float32Array(w * w);
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++) {
      const ax = Math.min(x, w - x),
        ay = Math.min(y, w - y),
        v = smoothValueNoise2D(ax * 0.027, ay * 0.035, 22),
        edge = smoothValueNoise2D(ax * 0.11, ay * 0.37, 76),
        speck = hash2D(x, y, 91);
      grain[y * w + x] =
        (v - 0.42) * 0.17 +
        (edge - 0.48) * 0.08 +
        (speck - 0.5) * 0.055 +
        (speck > 0.982 && edge > 0.49 ? 0.18 : 0);
    }
  return grain;
}
export function washPigment(
  c: CanvasRenderingContext2D,
  ink: string | CanvasGradient | CanvasPattern,
) {
  const solid = pigment(ink);
  if (typeof solid !== 'string' || !/^#[\da-f]{6}$/i.test(solid)) return solid;
  const existing = swatches.get(solid);
  if (existing) return existing;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 192;
  const ctx = tile.getContext('2d')!,
    img = ctx.createImageData(192, 192),
    rgb = color(solid),
    grain = inkGrain();
  for (let i = 0; i < grain.length; i++) {
    const w = grain[i];
    for (let n = 0; n < 3; n++)
      img.data[i * 4 + n] = rgb[n] + (w > 0 ? paper[n] - rgb[n] : rgb[n] - deep[n]) * w;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const p = c.createPattern(tile, 'repeat');
  if (!p) return solid;
  swatches.set(solid, p);
  return p;
}
