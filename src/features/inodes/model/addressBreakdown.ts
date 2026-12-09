import { fmt } from '@/utils/format';
import { BRANCH_FIRST_LOGICAL, type BlockResolution, PTRS_PER_BLOCK } from './blockMap';

export interface AddressingBreakdown {
  title: string;
  desc: string;
  offsetMath: string;
}

/**
 * Derives human-readable UNIX indexing formulas (N1/N2/N3 offsets) for a resolved logical block.
 */
export function getAddressingBreakdown(
  resolution: BlockResolution | null,
): AddressingBreakdown | null {
  if (!resolution) return null;
  const L = resolution.logical;

  if (resolution.route === 'direct') {
    return {
      title: 'Direccionamiento Directo',
      desc: '0 ≤ L < 12',
      offsetMath: `i_block[${L}] (sin bloques de índice)`,
    };
  }

  if (resolution.route === 'simple') {
    const N = L - 12;
    return {
      title: 'Ind. Simple (1 nivel)',
      desc: `N = L − 12 = ${fmt(N)}`,
      offsetMath: `N1 = [${fmt(N)}] en tabla de i_block[12]`,
    };
  }

  if (resolution.route === 'double') {
    const N = L - BRANCH_FIRST_LOGICAL.double;
    const n1 = Math.floor(N / PTRS_PER_BLOCK);
    const n2 = N % PTRS_PER_BLOCK;
    return {
      title: 'Ind. Doble (2 niveles)',
      desc: `N = L − ${fmt(BRANCH_FIRST_LOGICAL.double)} = ${fmt(N)}`,
      offsetMath: `N1 = ⌊${fmt(N)} / ${fmt(PTRS_PER_BLOCK)}⌋ = [${n1}]  │  N2 = ${fmt(N)} % ${fmt(PTRS_PER_BLOCK)} = [${n2}]`,
    };
  }

  const N = L - BRANCH_FIRST_LOGICAL.triple;
  const n1 = Math.floor(N / (PTRS_PER_BLOCK * PTRS_PER_BLOCK));
  const rem = N % (PTRS_PER_BLOCK * PTRS_PER_BLOCK);
  const n2 = Math.floor(rem / PTRS_PER_BLOCK);
  const n3 = rem % PTRS_PER_BLOCK;
  return {
    title: 'Ind. Triple (3 niveles)',
    desc: `N = L − ${fmt(BRANCH_FIRST_LOGICAL.triple)} = ${fmt(N)}`,
    offsetMath: `N1 = [${n1}] (÷1024²) │ N2 = [${n2}] (÷1024) │ N3 = [${n3}] (%1024)`,
  };
}
