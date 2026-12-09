import { useMemo, useState } from 'react';
import {
  LuArrowRight,
  LuDatabase,
  LuFileCode,
  LuHardDrive,
  LuNetwork,
  LuPlus,
  LuRoute,
} from 'react-icons/lu';
import type { DiagramTab } from '@/features/inodes/hooks/useInodeExplorer';
import {
  BLOCK_SIZE,
  BRANCH_FIRST_LOGICAL,
  type BlockMap,
  DIRECT_COUNT,
  PTRS_PER_BLOCK,
} from '@/features/inodes/model/blockMap';
import { fmt, fmtHex, formatBytes } from '@/utils/format';
import { handleActivateKeyDown } from './IndexBlockCard';
import { IndirectBranchSection } from './IndirectBranchSection';
import { ResolutionPathView } from './ResolutionPathView';
import { TargetDataBlocksGrid } from './TargetDataBlocksGrid';
import {
  buildDirectEntries,
  buildDoubleBranchModel,
  buildSimpleEntries,
  buildTripleBranchModel,
} from './diagramModel';

export type { DiagramTab };

interface BlockDiagramProps {
  map: BlockMap;
  dataBlocks: number;
  selectedLogical: number | null;
  onSelectLogical: (logical: number) => void;
  tab?: DiagramTab;
  onTabChange?: (tab: DiagramTab) => void;
  onQuickResize?: (blocks: number) => void;
}

export function BlockDiagram({
  map,
  dataBlocks,
  selectedLogical,
  onSelectLogical,
  tab: controlledTab,
  onTabChange,
  onQuickResize,
}: BlockDiagramProps) {
  const [internalTab, setInternalTab] = useState<DiagramTab>('all');
  const tab = controlledTab ?? internalTab;
  const setTab = (next: DiagramTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  const resolution = useMemo(() => {
    if (selectedLogical === null || selectedLogical < 0 || selectedLogical >= dataBlocks) {
      return null;
    }
    return map.resolve(selectedLogical);
  }, [map, selectedLogical, dataBlocks]);

  const hasDirect = dataBlocks > 0;
  const hasSimple = dataBlocks > DIRECT_COUNT;
  const hasDouble = dataBlocks > BRANCH_FIRST_LOGICAL.double;
  const hasTriple = dataBlocks > BRANCH_FIRST_LOGICAL.triple;

  const activeTab: DiagramTab =
    (tab === 'direct' && !hasDirect) ||
    (tab === 'simple' && !hasSimple) ||
    (tab === 'double' && !hasDouble) ||
    (tab === 'triple' && !hasTriple) ||
    (tab === 'path' && resolution === null)
      ? 'all'
      : tab;

  const directEntries = useMemo(
    () => buildDirectEntries(map, dataBlocks, resolution),
    [map, dataBlocks, resolution],
  );
  const simpleEntries = useMemo(
    () => buildSimpleEntries(map, dataBlocks, resolution),
    [map, dataBlocks, resolution],
  );
  const doubleInfo = useMemo(
    () => buildDoubleBranchModel(map, dataBlocks, resolution),
    [map, dataBlocks, resolution],
  );
  const tripleInfo = useMemo(
    () => buildTripleBranchModel(map, dataBlocks, resolution),
    [map, dataBlocks, resolution],
  );

  return (
    <div className="block-diagram-container" id="unix-block-diagram">
      <div className="diagram-nav-bar">
        <div className="diagram-nav-left">
          <span className="diagram-nav-title">
            <LuNetwork /> Diagrama de Bloques
          </span>
          <span
            className="diagram-format-chip"
            title="Cada dirección física corresponde a un puntero de 32 bits en hexadecimal"
          >
            Hex 32b
          </span>
        </div>

        <div className="diagram-tabs" role="tablist" aria-label="Filtros del diagrama">
          {(
            [
              { id: 'all', label: 'Todas', disabled: false },
              { id: 'direct', label: 'Directos [0..11]', disabled: !hasDirect },
              { id: 'simple', label: 'Ind. Simple [12]', disabled: !hasSimple },
              { id: 'double', label: 'Ind. Doble [13]', disabled: !hasDouble },
              { id: 'triple', label: 'Ind. Triple [14]', disabled: !hasTriple },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeTab === item.id}
              className={`diagram-tab-btn ${activeTab === item.id ? 'active' : ''} ${
                item.disabled ? 'disabled' : ''
              }`.trim()}
              onClick={() => setTab(item.id)}
              disabled={item.disabled}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'path'}
            className={`diagram-tab-btn diagram-tab-focus ${activeTab === 'path' ? 'active' : ''} ${
              resolution === null ? 'disabled' : ''
            }`.trim()}
            onClick={() => setTab('path')}
            disabled={resolution === null}
            title={
              resolution === null
                ? 'Selecciona un bloque lógico para ver su ruta'
                : `Ruta del bloque lógico L: ${fmt(resolution.logical)}`
            }
          >
            <LuRoute /> Ruta Bloque L
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        {dataBlocks === 0 ? (
          <div className="diagram-empty-state">
            <LuHardDrive className="empty-icon" />
            <h3>Archivo vacío (0 bytes asignados)</h3>
            <p>
              El inodo no tiene bloques asignados en disco. Los 15 punteros de{' '}
              <code>i_block[]</code> apuntan a <code>NULL</code>.
            </p>
            {onQuickResize ? (
              <div className="empty-cta-row">
                <button
                  type="button"
                  className="btn-empty-cta primary"
                  onClick={() => onQuickResize(1)}
                >
                  <LuPlus /> Cargar 1 bloque (4 KB)
                </button>
                <button
                  type="button"
                  className="btn-empty-cta"
                  onClick={() => onQuickResize(DIRECT_COUNT + 1)}
                >
                  Ejemplo 52 KB (Ind. Simple)
                </button>
              </div>
            ) : (
              <span className="empty-hint">
                Usá el panel de control lateral para cargar bloques o elegir un tamaño.
              </span>
            )}
          </div>
        ) : (
          <div className="diagram-branches-flow">
            {activeTab === 'path' && resolution && (
              <ResolutionPathView resolution={resolution} onSelectLogical={onSelectLogical} />
            )}

            {(activeTab === 'all' || activeTab === 'direct') && hasDirect && (
              <section className="diagram-branch-section">
                <div className="branch-section-header">
                  <div className="section-title-wrap">
                    <LuDatabase className="branch-icon icon-direct" />
                    <h4>
                      Punteros Directos: <code>i_block[0..11]</code>
                    </h4>
                  </div>
                  <div className="branch-header-badges">
                    <span className="branch-stats-tag">
                      {Math.min(dataBlocks, DIRECT_COUNT)} / 12 (
                      {formatBytes(Math.min(dataBlocks, DIRECT_COUNT) * BLOCK_SIZE)})
                    </span>
                  </div>
                </div>

                <div className="branch-flow-row">
                  <div className="diagram-source-block block-inode-pointers">
                    <div className="source-block-title">
                      <LuFileCode /> i_block[0..11]
                    </div>
                    <div className="source-slots-list">
                      {directEntries.map((item, idx) => {
                        if ('isGap' in item) {
                          return (
                            <div key={`direct-gap-${idx}`} className="source-slot-gap font-mono">
                              ··· {item.count} más ···
                            </div>
                          );
                        }
                        return (
                          <div
                            key={`direct-slot-${item.entryIdx}`}
                            className={`source-slot-row ${item.isActive ? 'active-slot' : ''}`}
                            onClick={() => onSelectLogical(item.logical)}
                            onKeyDown={(e) =>
                              handleActivateKeyDown(e, () => onSelectLogical(item.logical))
                            }
                            role="button"
                            tabIndex={0}
                          >
                            <span className="slot-name font-mono">[{item.entryIdx}]</span>
                            <span className="slot-arrow">➜</span>
                            <span className="slot-target font-mono">{fmtHex(item.physical)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  <TargetDataBlocksGrid
                    entries={directEntries}
                    keyPrefix="direct"
                    showGapRange
                    showCardTitle
                    onSelectLogical={onSelectLogical}
                  />
                </div>
              </section>
            )}

            {(activeTab === 'all' || activeTab === 'simple') && hasSimple && (
              <IndirectBranchSection
                iconClass="icon-simple"
                headerContent={
                  <>
                    Indirecto Simple (1 nivel): <code>i_block[12]</code> (1.024 punteros · 4 MB)
                  </>
                }
                statsLabel={`${fmt(Math.min(dataBlocks - DIRECT_COUNT, PTRS_PER_BLOCK))} / 1.024`}
                sourceTitle={
                  <>
                    <LuFileCode /> Inodo
                  </>
                }
                sourceSlotLabel="[12]"
                sourcePhysical={map.node({ branch: 'simple', path: [] }).physical}
                isSourceActive={resolution?.route === 'simple'}
                tiers={[
                  {
                    title: 'ÍNDICE N1 (4 KB)',
                    badgeClass: 'badge-simple',
                    physical: map.node({ branch: 'simple', path: [] }).physical,
                    entries: simpleEntries,
                    keyPrefix: 'simple',
                    gapNoun: 'punteros más',
                    arrowLabel: '➜',
                  },
                ]}
                targetEntries={simpleEntries}
                targetKeyPrefix="simple"
                onSelectLogical={onSelectLogical}
              />
            )}

            {(activeTab === 'all' || activeTab === 'double') && hasDouble && doubleInfo && (
              <IndirectBranchSection
                iconClass="icon-double"
                headerContent={
                  <>
                    Indirecto Doble (2 niveles): <code>i_block[13]</code> (1.048.576 punteros · 4
                    GB)
                  </>
                }
                statsLabel={`${fmt(Math.min(dataBlocks - BRANCH_FIRST_LOGICAL.double, PTRS_PER_BLOCK ** 2))} bloques`}
                sourceTitle="i_block[13]"
                sourceSlotLabel="[13]"
                sourcePhysical={doubleInfo.l1Node.physical}
                isSourceActive={resolution?.route === 'double'}
                multiTier
                tiers={[
                  {
                    title: 'ÍNDICE N1 (Doble)',
                    badgeClass: 'badge-double',
                    physical: doubleInfo.l1Node.physical,
                    entries: doubleInfo.l1Entries,
                    keyPrefix: 'double-l1',
                    gapNoun: 'subtablas N2',
                    arrowLabel: '➜ N2:',
                    slotTitlePrefix: 'Subtabla N2',
                  },
                  {
                    title: `ÍNDICE N2 (Subtabla [${doubleInfo.activeL1}])`,
                    badgeClass: 'badge-double',
                    physical: doubleInfo.l2Node.physical,
                    entries: doubleInfo.l2Entries,
                    keyPrefix: 'double',
                    gapNoun: 'punteros a datos',
                    arrowLabel: '➜',
                  },
                ]}
                targetEntries={doubleInfo.l2Entries}
                targetKeyPrefix="double"
                onSelectLogical={onSelectLogical}
              />
            )}

            {(activeTab === 'all' || activeTab === 'triple') && hasTriple && tripleInfo && (
              <IndirectBranchSection
                iconClass="icon-triple"
                headerContent={
                  <>
                    Indirecto Triple (3 niveles): <code>i_block[14]</code> (~1.074 mil millones · 4
                    TB)
                  </>
                }
                statsLabel={`${fmt(Math.max(0, dataBlocks - BRANCH_FIRST_LOGICAL.triple))} bloques`}
                sourceTitle="i_block[14]"
                sourceSlotLabel="[14]"
                sourcePhysical={tripleInfo.l1Node.physical}
                isSourceActive={resolution?.route === 'triple'}
                multiTier
                tiers={[
                  {
                    title: 'ÍNDICE N1 (Triple)',
                    badgeClass: 'badge-triple',
                    physical: tripleInfo.l1Node.physical,
                    entries: tripleInfo.l1Entries,
                    keyPrefix: 'triple-l1',
                    gapNoun: 'subtablas N2',
                    arrowLabel: '➜ N2:',
                    slotTitlePrefix: 'Subtabla N2',
                  },
                  {
                    title: `ÍNDICE N2 (Subtabla [${tripleInfo.activeL1}])`,
                    badgeClass: 'badge-triple',
                    physical: tripleInfo.l2Node.physical,
                    entries: tripleInfo.l2Entries,
                    keyPrefix: 'triple-l2',
                    gapNoun: 'subtablas N3',
                    arrowLabel: '➜ N3:',
                    slotTitlePrefix: 'Subtabla N3',
                  },
                  {
                    title: `ÍNDICE N3 (Subtabla [${tripleInfo.activeL2}])`,
                    badgeClass: 'badge-triple',
                    physical: tripleInfo.l3Node.physical,
                    entries: tripleInfo.l3Entries,
                    keyPrefix: 'triple',
                    gapNoun: 'punteros a datos',
                    arrowLabel: '➜',
                  },
                ]}
                targetEntries={tripleInfo.l3Entries}
                targetKeyPrefix="triple"
                onSelectLogical={onSelectLogical}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
