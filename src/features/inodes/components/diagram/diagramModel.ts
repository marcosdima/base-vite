import {
  BRANCH_FIRST_LOGICAL,
  type BlockMap,
  type BlockResolution,
  type NodeInfo,
  DIRECT_COUNT,
  PTRS_PER_BLOCK,
} from '@/features/inodes/model/blockMap';
import { type RepresentativeItem, getRepresentativeEntries } from '@/utils/range';

export interface DoubleBranchModel {
  l1Node: NodeInfo;
  l1Count: number;
  l1Entries: RepresentativeItem[];
  activeL1: number;
  l2Node: NodeInfo;
  l2Entries: RepresentativeItem[];
  l2BaseLogical: number;
}

export interface TripleBranchModel {
  l1Node: NodeInfo;
  l1Count: number;
  l1Entries: RepresentativeItem[];
  l2Node: NodeInfo;
  l2Count: number;
  l2Entries: RepresentativeItem[];
  l3Node: NodeInfo;
  l3Entries: RepresentativeItem[];
  activeL1: number;
  activeL2: number;
  l3BaseLogical: number;
}

export function buildDirectEntries(
  map: BlockMap,
  dataBlocks: number,
  resolution: BlockResolution | null,
): RepresentativeItem[] {
  const count = Math.min(DIRECT_COUNT, dataBlocks);
  const activeSlot = resolution?.route === 'direct' ? resolution.slot : null;
  return getRepresentativeEntries(count, 0, activeSlot, (i) => map.directPhysical(i));
}

export function buildSimpleEntries(
  map: BlockMap,
  dataBlocks: number,
  resolution: BlockResolution | null,
): RepresentativeItem[] {
  if (dataBlocks <= DIRECT_COUNT) return [];
  const count = Math.min(PTRS_PER_BLOCK, dataBlocks - DIRECT_COUNT);
  const activeSlot = resolution?.route === 'simple' ? resolution.path[0]! : null;
  return getRepresentativeEntries(count, DIRECT_COUNT, activeSlot, (i) =>
    map.dataPhysical(DIRECT_COUNT + i),
  );
}

export function buildDoubleBranchModel(
  map: BlockMap,
  dataBlocks: number,
  resolution: BlockResolution | null,
): DoubleBranchModel | null {
  if (dataBlocks <= BRANCH_FIRST_LOGICAL.double) return null;

  const l1Node = map.node({ branch: 'double', path: [] });
  const l1Count = Math.min(
    PTRS_PER_BLOCK,
    Math.ceil((dataBlocks - BRANCH_FIRST_LOGICAL.double) / PTRS_PER_BLOCK),
  );
  const isBranchActive = resolution?.route === 'double';
  const activeL1 = isBranchActive ? resolution.path[0]! : 0;
  const activeL2 = isBranchActive ? resolution.path[1]! : null;

  const l1Entries = getRepresentativeEntries(
    l1Count,
    BRANCH_FIRST_LOGICAL.double,
    isBranchActive ? activeL1 : null,
    (idx) => map.node({ branch: 'double', path: [idx] }).physical,
    PTRS_PER_BLOCK,
  );

  const l2Node = map.node({ branch: 'double', path: [activeL1] });
  const l2BaseLogical = BRANCH_FIRST_LOGICAL.double + activeL1 * PTRS_PER_BLOCK;
  const l2TotalAvailable = Math.max(0, dataBlocks - l2BaseLogical);
  const l2Count = Math.min(PTRS_PER_BLOCK, l2TotalAvailable);

  const l2Entries = getRepresentativeEntries(l2Count, l2BaseLogical, activeL2, (i) =>
    map.dataPhysical(l2BaseLogical + i),
  );

  return { l1Node, l1Count, l1Entries, activeL1, l2Node, l2Entries, l2BaseLogical };
}

export function buildTripleBranchModel(
  map: BlockMap,
  dataBlocks: number,
  resolution: BlockResolution | null,
): TripleBranchModel | null {
  if (dataBlocks <= BRANCH_FIRST_LOGICAL.triple) return null;

  const l1Node = map.node({ branch: 'triple', path: [] });
  const l1Count = Math.min(
    PTRS_PER_BLOCK,
    Math.ceil((dataBlocks - BRANCH_FIRST_LOGICAL.triple) / PTRS_PER_BLOCK ** 2),
  );
  const isBranchActive = resolution?.route === 'triple';
  const activeL1 = isBranchActive ? resolution.path[0]! : 0;
  const activeL2 = isBranchActive ? resolution.path[1]! : 0;
  const activeL3 = isBranchActive ? resolution.path[2]! : null;

  const l1Entries = getRepresentativeEntries(
    l1Count,
    BRANCH_FIRST_LOGICAL.triple,
    isBranchActive ? activeL1 : null,
    (idx) => map.node({ branch: 'triple', path: [idx] }).physical,
    PTRS_PER_BLOCK ** 2,
  );

  const l2Node = map.node({ branch: 'triple', path: [activeL1] });
  const l2BaseLogical = BRANCH_FIRST_LOGICAL.triple + activeL1 * PTRS_PER_BLOCK ** 2;
  const l2Count = Math.min(
    PTRS_PER_BLOCK,
    Math.max(0, Math.ceil((dataBlocks - l2BaseLogical) / PTRS_PER_BLOCK)),
  );

  const l2Entries = getRepresentativeEntries(
    l2Count,
    l2BaseLogical,
    isBranchActive ? activeL2 : null,
    (idx) => map.node({ branch: 'triple', path: [activeL1, idx] }).physical,
    PTRS_PER_BLOCK,
  );

  const l3Node = map.node({ branch: 'triple', path: [activeL1, activeL2] });
  const l3BaseLogical = l2BaseLogical + activeL2 * PTRS_PER_BLOCK;
  const l3TotalAvailable = Math.max(0, dataBlocks - l3BaseLogical);
  const l3Count = Math.min(PTRS_PER_BLOCK, l3TotalAvailable);

  const l3Entries = getRepresentativeEntries(l3Count, l3BaseLogical, activeL3, (i) =>
    map.dataPhysical(l3BaseLogical + i),
  );

  return {
    l1Node,
    l1Count,
    l1Entries,
    l2Node,
    l2Count,
    l2Entries,
    l3Node,
    l3Entries,
    activeL1,
    activeL2,
    l3BaseLogical,
  };
}
