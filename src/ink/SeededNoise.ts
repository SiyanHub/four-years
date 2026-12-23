export function hash2D(x: number, y: number, seed = 1) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 144269);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export const signedHash = (x: number, y: number, seed = 1) => hash2D(x, y, seed) * 2 - 1;
export function smoothValueNoise2D(x: number, y: number, seed = 1) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let u = x - i,
    v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const a = hash2D(i, j, seed) * (1 - u) + hash2D(i + 1, j, seed) * u,
    b = hash2D(i, j + 1, seed) * (1 - u) + hash2D(i + 1, j + 1, seed) * u;
  return a * (1 - v) + b * v;
}
export function fbm1D(x: number, seed = 1) {
  return (
    smoothValueNoise2D(x, 0, seed) * 0.57 +
    smoothValueNoise2D(x * 2.13, 0, seed + 1) * 0.29 +
    smoothValueNoise2D(x * 4.31, 0, seed + 2) * 0.14
  );
}
