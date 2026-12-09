import { describe, expect, it } from 'vitest';
import { getAddressingBreakdown } from './addressBreakdown';
import { BlockMap } from './blockMap';

describe('getAddressingBreakdown', () => {
  const map = new BlockMap(1234);

  it('returns null when resolution is null', () => {
    expect(getAddressingBreakdown(null)).toBeNull();
  });

  it('computes direct, simple, double, and triple breakdowns accurately', () => {
    expect(getAddressingBreakdown(map.resolve(3))).toEqual({
      title: 'Direccionamiento Directo',
      desc: '0 ≤ L < 12',
      offsetMath: 'i_block[3] (sin bloques de índice)',
    });

    expect(getAddressingBreakdown(map.resolve(12))).toEqual({
      title: 'Ind. Simple (1 nivel)',
      desc: 'N = L − 12 = 0',
      offsetMath: 'N1 = [0] en tabla de i_block[12]',
    });

    const doubleRes = getAddressingBreakdown(map.resolve(2000));
    expect(doubleRes?.title).toBe('Ind. Doble (2 niveles)');
    expect(doubleRes?.offsetMath).toContain('[0]');
    expect(doubleRes?.offsetMath).toContain('[964]');

    const tripleRes = getAddressingBreakdown(map.resolve(12 + 1024 + 1024 ** 2 + 5));
    expect(tripleRes?.title).toBe('Ind. Triple (3 niveles)');
    expect(tripleRes?.offsetMath).toContain('N3 = [5]');
  });
});
