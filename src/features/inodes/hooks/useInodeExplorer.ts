import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAddressingBreakdown } from '@/features/inodes/model/addressBreakdown';
import {
  BRANCH_FIRST_LOGICAL,
  BlockMap,
  DIRECT_COUNT,
  MAX_DATA_BLOCKS,
  blocksForBytes,
} from '@/features/inodes/model/blockMap';
import {
  buildFcbMetadataItems,
  createInodeDisplayMetadata,
} from '@/features/inodes/model/fcbMetadata';

export type DiagramTab = 'all' | 'direct' | 'simple' | 'double' | 'triple' | 'path';
export type SizeUnit = 'KB' | 'MB' | 'GB' | 'TB';

export const SIZE_UNITS: Record<SizeUnit, number> = {
  KB: 1024,
  MB: 1024 ** 2,
  GB: 1024 ** 3,
  TB: 1024 ** 4,
};

export interface SizePreset {
  label: string;
  hint: string;
  blocks: number;
}

export const SIZE_PRESETS: readonly SizePreset[] = [
  { label: '48 KB', hint: 'Llena los 12 directos', blocks: DIRECT_COUNT },
  { label: '52 KB', hint: 'Primer bloque indirecto simple', blocks: DIRECT_COUNT + 1 },
  {
    label: '4 MB+',
    hint: '4 MB + 48 KB · Llena el indirecto simple',
    blocks: BRANCH_FIRST_LOGICAL.double,
  },
  {
    label: '100 MB',
    hint: 'Dentro del indirecto doble',
    blocks: blocksForBytes(100 * SIZE_UNITS.MB),
  },
  { label: '≈ 4 GB', hint: 'Llena el indirecto doble', blocks: BRANCH_FIRST_LOGICAL.triple },
  { label: '10 GB', hint: 'Entra al indirecto triple', blocks: blocksForBytes(10 * SIZE_UNITS.GB) },
  { label: '≈ 4 TB', hint: 'Máximo · Los tres niveles llenos', blocks: MAX_DATA_BLOCKS },
];

export interface UseInodeExplorerOptions {
  initialBlocks?: number;
  initialSelectedLogical?: number | null;
  initialViewMode?: 'pointers' | 'metadata';
  initialDiagramTab?: DiagramTab;
}

export function useInodeExplorer({
  initialBlocks = 0,
  initialSelectedLogical = null,
  initialViewMode = 'pointers',
  initialDiagramTab = 'all',
}: UseInodeExplorerOptions = {}) {
  const clampedInitialBlocks = Math.max(0, Math.min(MAX_DATA_BLOCKS, initialBlocks));
  const clampedInitialLogical =
    initialSelectedLogical !== null && clampedInitialBlocks > 0
      ? Math.max(0, Math.min(clampedInitialBlocks - 1, initialSelectedLogical))
      : null;

  const [dataBlocks, setDataBlocks] = useState<number>(clampedInitialBlocks);
  const [selectedLogical, setSelectedLogical] = useState<number | null>(clampedInitialLogical);
  const [logicalInput, setLogicalInput] = useState<string>(String(clampedInitialLogical ?? 0));
  const [viewMode, setViewMode] = useState<'pointers' | 'metadata'>(initialViewMode);
  const [diagramTab, setDiagramTab] = useState<DiagramTab>(initialDiagramTab);
  const [selectedMetaId, setSelectedMetaId] = useState<string | null>(null);
  const [sizeInput, setSizeInput] = useState<string>('');
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>('MB');

  const map = useMemo(() => new BlockMap(1234), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMetaId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalBlocks = useMemo(() => map.totalBlocks(dataBlocks), [map, dataBlocks]);
  const indexBlocks = useMemo(() => map.indexBlocks(dataBlocks), [map, dataBlocks]);
  const metadata = useMemo(() => createInodeDisplayMetadata(dataBlocks), [dataBlocks]);

  const resolution = useMemo(
    () =>
      selectedLogical !== null && selectedLogical < dataBlocks
        ? map.resolve(selectedLogical)
        : null,
    [map, selectedLogical, dataBlocks],
  );

  const calcDetails = useMemo(() => getAddressingBreakdown(resolution), [resolution]);

  const selectLogical = useCallback((logical: number | null, blocks: number) => {
    if (logical === null || blocks === 0) {
      setSelectedLogical(null);
      setLogicalInput('0');
      return;
    }
    const clamped = Math.max(0, Math.min(blocks - 1, logical));
    setSelectedLogical(clamped);
    setLogicalInput(String(clamped));
  }, []);

  const resize = useCallback(
    (blocks: number) => {
      const next = Math.max(0, Math.min(MAX_DATA_BLOCKS, Math.round(blocks)));
      setDataBlocks(next);
      selectLogical(next > 0 ? next - 1 : null, next);
    },
    [selectLogical],
  );

  const applyTypedSize = useCallback(() => {
    const value = parseFloat(sizeInput.replace(',', '.'));
    if (Number.isFinite(value) && value >= 0) {
      resize(blocksForBytes(value * SIZE_UNITS[sizeUnit]));
      setSizeInput('');
    }
  }, [resize, sizeInput, sizeUnit]);

  const metaItems = useMemo(
    () => buildFcbMetadataItems(metadata, dataBlocks, indexBlocks),
    [metadata, dataBlocks, indexBlocks],
  );

  const selectedMeta = useMemo(() => {
    if (!selectedMetaId) return null;
    return metaItems.find((item) => item.id === selectedMetaId) ?? null;
  }, [metaItems, selectedMetaId]);

  return {
    map,
    dataBlocks,
    totalBlocks,
    indexBlocks,
    metadata,
    selectedLogical,
    setSelectedLogical,
    logicalInput,
    setLogicalInput,
    viewMode,
    setViewMode,
    diagramTab,
    setDiagramTab,
    selectedMetaId,
    setSelectedMetaId,
    selectedMeta,
    sizeInput,
    setSizeInput,
    sizeUnit,
    setSizeUnit,
    resolution,
    calcDetails,
    metaItems,
    selectLogical,
    resize,
    applyTypedSize,
  };
}
