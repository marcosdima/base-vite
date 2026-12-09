/**
 * Deterministic 32-bit integer hash (Avalanche / Murmur-style).
 * Useful for O(1) procedural generation and repeatable pseudo-random indexing.
 */
export function hash32(x: number, seed: number = 0): number {
  let h = (x ^ seed) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}
