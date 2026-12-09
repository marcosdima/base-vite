import { describe, expect, it } from 'vitest';
import { hash32 } from './random';

describe('random utilities', () => {
  it('produces deterministic 32-bit hashes', () => {
    expect(hash32(42, 1234)).toBe(hash32(42, 1234));
    expect(hash32(42, 1234)).not.toBe(hash32(43, 1234));
    expect(hash32(42, 1234)).toBeGreaterThanOrEqual(0);
    expect(hash32(42, 1234)).toBeLessThan(2 ** 32);
  });
});
