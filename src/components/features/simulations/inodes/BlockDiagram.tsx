import { useMemo, useState } from 'react';
import {
  LuArrowRight,
  LuDatabase,
  LuFileCode,
  LuHardDrive,
  LuLayers,
  LuNetwork,
  LuPlus,
  LuRoute,
} from 'react-icons/lu';
import {
  BLOCK_SIZE,
  BRANCH_FIRST_LOGICAL,
  type BlockMap,
  type Branch,
  DIRECT_COUNT,
  PTRS_PER_BLOCK,
} from '../../../../features/simulations/inodes/blockMap';
import { fmt, fmtHex, formatBytes } from '../../../../utils/format';
import { type RepresentativeItem, getRepresentativeEntries } from '../../../../utils/range';

export type DiagramTab = 'all' | 'direct' | 'simple' | 'double' | 'triple' | 'path';

const ROUTE_LABEL: Record<Branch, string> = {
  simple: 'Ind. Simple',
  double: 'Ind. Doble',
  triple: 'Ind. Triple',
};

function handleActivateKeyDown(e: React.KeyboardEvent, callback: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    callback();
  }
}

interface IndexBlockCardProps {
  title: string;
  badgeClass: string;
  physical: number;
  entries: RepresentativeItem[];
  keyPrefix: string;
  gapNoun: string;
  arrowLabel: string;
  slotTitlePrefix?: string;
  onSelectLogical: (logical: number) => void;
}

function IndexBlockCard({
  title,
  badgeClass,
  physical,
  entries,
  keyPrefix,
  gapNoun,
  arrowLabel,
  slotTitlePrefix,
  onSelectLogical,
}: IndexBlockCardProps) {
  return (
    <div className="diagram-index-block-card">
      <div className={`index-card-header ${badgeClass}`}>
        <div className="index-type-tag">{title}</div>
        <div className="index-phys font-mono">{fmtHex(physical)}</div>
      </div>
      <div className="index-slots-container">
        {entries.map((entry, idx) => {
          if ('isGap' in entry) {
            return (
              <div key={`${keyPrefix}-gap-${idx}`} className="index-gap-row font-mono">
                ··· [{entry.from}..{entry.to}]: {fmt(entry.count)} {gapNoun} ···
              </div>
            );
          }
          return (
            <div
              key={`${keyPrefix}-slot-${entry.entryIdx}`}
              className={`index-slot-item ${entry.isActive ? 'active-slot' : ''}`}
              onClick={() => onSelectLogical(entry.logical)}
              onKeyDown={(e) => handleActivateKeyDown(e, () => onSelectLogical(entry.logical))}
              role="button"
              tabIndex={0}
              title={
                slotTitlePrefix
                  ? `${slotTitlePrefix} [${entry.entryIdx}] · Clic para seleccionarla`
                  : undefined
              }
            >
              <span className="idx-num font-mono">[{entry.entryIdx}]</span>
              <span className="idx-arrow">{arrowLabel}</span>
              <span className="idx-target font-mono">{fmtHex(entry.physical)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface TargetDataBlocksGridProps {
  entries: RepresentativeItem[];
  keyPrefix: string;
  showGapRange?: boolean;
  showCardTitle?: boolean;
  onSelectLogical: (logical: number) => void;
}

function TargetDataBlocksGrid({
  entries,
  keyPrefix,
  showGapRange = false,
  showCardTitle = false,
  onSelectLogical,
}: TargetDataBlocksGridProps) {
  return (
    <div className="diagram-target-blocks-grid">
      {entries.map((entry, idx) => {
        if ('isGap' in entry) {
          return (
            <div key={`${keyPrefix}-block-gap-${idx}`} className="diagram-card-gap">
              <span>
                {showGapRange
                  ? `··· [${entry.from}..${entry.to}]: ${fmt(entry.count)} bloques más ···`
                  : `··· ${fmt(entry.count)} bloques más ···`}
              </span>
            </div>
          );
        }
        return (
          <div
            key={`${keyPrefix}-data-${entry.entryIdx}`}
            className={`diagram-card block-card-data ${entry.isActive ? 'is-target-active' : ''}`}
            onClick={() => onSelectLogical(entry.logical)}
            onKeyDown={(e) => handleActivateKeyDown(e, () => onSelectLogical(entry.logical))}
            role="button"
            tabIndex={0}
            title={
              showCardTitle
                ? `Clic para inspeccionar bloque lógico L: ${fmt(entry.logical)}`
                : undefined
            }
          >
            <div className="card-badge-header badge-data">
              <span>DATOS L: {fmt(entry.logical)}</span>
              <span className="badge-offset font-mono">
                {formatBytes(entry.logical * BLOCK_SIZE)}
              </span>
            </div>
            <div className="card-phys-address font-mono">{fmtHex(entry.physical)}</div>
            <div className="card-data-info">Bloque 4 KB</div>
          </div>
        );
      })}
    </div>
  );
}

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

  // Direct pointers representative items
  const directEntries = useMemo(() => {
    const count = Math.min(DIRECT_COUNT, dataBlocks);
    const activeSlot = resolution?.route === 'direct' ? resolution.slot : null;
    return getRepresentativeEntries(count, 0, activeSlot, (i) => map.directPhysical(i));
  }, [dataBlocks, resolution, map]);

  // Simple indirect representative items
  const simpleEntries = useMemo(() => {
    if (!hasSimple) return [];
    const count = Math.min(PTRS_PER_BLOCK, dataBlocks - DIRECT_COUNT);
    const activeSlot = resolution?.route === 'simple' ? resolution.path[0]! : null;
    return getRepresentativeEntries(count, DIRECT_COUNT, activeSlot, (i) =>
      map.dataPhysical(DIRECT_COUNT + i),
    );
  }, [hasSimple, dataBlocks, resolution, map]);

  // Double indirect representative items (Level 1 and Level 2)
  const doubleInfo = useMemo(() => {
    if (!hasDouble) return null;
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
  }, [hasDouble, dataBlocks, resolution, map]);

  // Triple indirect representative items
  const tripleInfo = useMemo(() => {
    if (!hasTriple) return null;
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
  }, [hasTriple, dataBlocks, resolution, map]);

  const isSimpleActive = resolution?.route === 'simple';
  const isDoubleActive = resolution?.route === 'double';
  const isTripleActive = resolution?.route === 'triple';

  return (
    <div className="block-diagram-container" id="ext4-block-diagram">
      {/* Barra de navegación de vistas del diagrama */}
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
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            className={`diagram-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setTab('all')}
          >
            Todas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'direct'}
            className={`diagram-tab-btn ${activeTab === 'direct' ? 'active' : ''} ${
              !hasDirect ? 'disabled' : ''
            }`}
            onClick={() => setTab('direct')}
            disabled={!hasDirect}
          >
            Directos [0..11]
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'simple'}
            className={`diagram-tab-btn ${activeTab === 'simple' ? 'active' : ''} ${
              !hasSimple ? 'disabled' : ''
            }`}
            onClick={() => setTab('simple')}
            disabled={!hasSimple}
          >
            Ind. Simple [12]
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'double'}
            className={`diagram-tab-btn ${activeTab === 'double' ? 'active' : ''} ${
              !hasDouble ? 'disabled' : ''
            }`}
            onClick={() => setTab('double')}
            disabled={!hasDouble}
          >
            Ind. Doble [13]
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'triple'}
            className={`diagram-tab-btn ${activeTab === 'triple' ? 'active' : ''} ${
              !hasTriple ? 'disabled' : ''
            }`}
            onClick={() => setTab('triple')}
            disabled={!hasTriple}
          >
            Ind. Triple [14]
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'path'}
            className={`diagram-tab-btn diagram-tab-focus ${activeTab === 'path' ? 'active' : ''} ${
              resolution === null ? 'disabled' : ''
            }`}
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

      {/* Contenido principal del diagrama */}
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
            {/* VISTA 1: RUTA FOCALIZADA DEL BLOQUE LÓGICO SELECCIONADO */}
            {activeTab === 'path' && resolution && (
              <section className="diagram-branch-section branch-highlighted">
                <div className="branch-section-header">
                  <div className="section-title-wrap">
                    <LuRoute className="branch-icon highlight-cyan" />
                    <h4>
                      Ruta Completa de Resolución: Bloque Lógico L = {fmt(resolution.logical)}
                    </h4>
                  </div>
                  <span className="badge-hops-count">
                    {resolution.route === 'direct'
                      ? 'Direccionamiento Directo'
                      : resolution.route === 'simple'
                        ? 'Ind. Simple (1 nivel)'
                        : resolution.route === 'double'
                          ? 'Ind. Doble (2 niveles)'
                          : 'Ind. Triple (3 niveles)'}
                  </span>
                </div>

                <div className="flow-chain-container">
                  {/* Nodo Inodo */}
                  <div className="diagram-card block-card-inode">
                    <div className="card-badge-header">INODO (EN RAM)</div>
                    <div className="card-body-mono">
                      <span className="mono-label">Puntero:</span>
                      <strong className="mono-val text-cyan">i_block[{resolution.slot}]</strong>
                    </div>
                    <div className="card-footer-mono">
                      {resolution.route === 'direct'
                        ? 'Direccionamiento Directo'
                        : ROUTE_LABEL[resolution.route]}
                    </div>
                  </div>

                  {/* Flecha hacia el siguiente paso */}
                  <div className="flow-arrow-step">
                    <LuArrowRight className="svg-flow-arrow" />
                  </div>

                  {/* Pasos de bloques de índices intermedios */}
                  {resolution.hops.map((hop, hopIdx) => (
                    <div key={`path-hop-${hopIdx}`} className="flow-step-wrapper">
                      <div className="diagram-card block-card-index">
                        <div className="card-badge-header badge-index">
                          {hop.level === 'N1'
                            ? 'ÍNDICE NIVEL 1 (N1)'
                            : hop.level === 'N2'
                              ? 'ÍNDICE NIVEL 2 (N2)'
                              : 'ÍNDICE NIVEL 3 (N3)'}
                        </div>
                        <div className="card-phys-address font-mono">{fmtHex(hop.physical)}</div>
                        <div className="card-entry-target">
                          <span>Entrada [{fmt(hop.entry)}]</span>
                          <span className="entry-tag-role">puntero ➜</span>
                        </div>
                      </div>

                      <div className="flow-arrow-step">
                        <LuArrowRight className="svg-flow-arrow" />
                      </div>
                    </div>
                  ))}

                  {/* Nodo Bloque de Datos Final */}
                  <div
                    className="diagram-card block-card-data is-target-active"
                    onClick={() => onSelectLogical(resolution.logical)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLogical(resolution.logical);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    title="Bloque de datos final que almacena el contenido"
                  >
                    <div className="card-badge-header badge-data">BLOQUE DE DATOS</div>
                    <div className="card-phys-address font-mono text-cyan">
                      {fmtHex(resolution.dataPhysical)}
                    </div>
                    <div className="card-data-info">
                      <div>
                        Bloque lógico: <strong>L = {fmt(resolution.logical)}</strong>
                      </div>
                      <div>
                        Bytes: {fmt(resolution.logical * BLOCK_SIZE)} –{' '}
                        {fmt((resolution.logical + 1) * BLOCK_SIZE - 1)} B
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* RAMA 1: PUNTEROS DIRECTOS (i_block[0..11]) */}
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
                  {/* Bloque Origen: Inodo Directos */}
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
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectLogical(item.logical);
                              }
                            }}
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

                  {/* Bloques de Datos Físicos Directos */}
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

            {/* RAMA 2: INDIRECTO SIMPLE (i_block[12]) */}
            {(activeTab === 'all' || activeTab === 'simple') && hasSimple && (
              <section className="diagram-branch-section">
                <div className="branch-section-header">
                  <div className="section-title-wrap">
                    <LuLayers className="branch-icon icon-simple" />
                    <h4>
                      Indirecto Simple (1 nivel): <code>i_block[12]</code> (1.024 punteros · 4 MB)
                    </h4>
                  </div>
                  <div className="branch-header-badges">
                    <span className="branch-stats-tag">
                      {fmt(Math.min(dataBlocks - DIRECT_COUNT, PTRS_PER_BLOCK))} / 1.024
                    </span>
                  </div>
                </div>

                <div className="branch-flow-row">
                  {/* Origen: Puntero i_block[12] */}
                  <div className="diagram-source-block">
                    <div className="source-block-title">
                      <LuFileCode /> Inodo
                    </div>
                    <div className="source-slots-list">
                      <div className={`source-slot-row ${isSimpleActive ? 'active-slot' : ''}`}>
                        <span className="slot-name font-mono">[12]</span>
                        <span className="slot-arrow">➜</span>
                        <span className="slot-target font-mono">
                          {fmtHex(map.node({ branch: 'simple', path: [] }).physical)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Bloque de Índices Simple */}
                  <IndexBlockCard
                    title="ÍNDICE N1 (4 KB)"
                    badgeClass="badge-simple"
                    physical={map.node({ branch: 'simple', path: [] }).physical}
                    entries={simpleEntries}
                    keyPrefix="simple"
                    gapNoun="punteros más"
                    arrowLabel="➜"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Bloques de Datos del Indirecto Simple */}
                  <TargetDataBlocksGrid
                    entries={simpleEntries}
                    keyPrefix="simple"
                    onSelectLogical={onSelectLogical}
                  />
                </div>
              </section>
            )}

            {/* RAMA 3: INDIRECTO DOBLE (i_block[13]) */}
            {(activeTab === 'all' || activeTab === 'double') && hasDouble && doubleInfo && (
              <section className="diagram-branch-section">
                <div className="branch-section-header">
                  <div className="section-title-wrap">
                    <LuLayers className="branch-icon icon-double" />
                    <h4>
                      Indirecto Doble (2 niveles): <code>i_block[13]</code> (1.048.576 punteros · 4
                      GB)
                    </h4>
                  </div>
                  <div className="branch-header-badges">
                    <span className="branch-stats-tag">
                      {fmt(Math.min(dataBlocks - BRANCH_FIRST_LOGICAL.double, PTRS_PER_BLOCK ** 2))}{' '}
                      bloques
                    </span>
                  </div>
                </div>

                <div className="branch-flow-row flow-multi-tier">
                  {/* Origen: Puntero i_block[13] */}
                  <div className="diagram-source-block">
                    <div className="source-block-title">i_block[13]</div>
                    <div className="source-slots-list">
                      <div className={`source-slot-row ${isDoubleActive ? 'active-slot' : ''}`}>
                        <span className="slot-name font-mono">[13]</span>
                        <span className="slot-arrow">➜</span>
                        <span className="slot-target font-mono">
                          {fmtHex(doubleInfo.l1Node.physical)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Nivel 1: Bloque de Índices N1 */}
                  <IndexBlockCard
                    title="ÍNDICE N1 (Doble)"
                    badgeClass="badge-double"
                    physical={doubleInfo.l1Node.physical}
                    entries={doubleInfo.l1Entries}
                    keyPrefix="double-l1"
                    gapNoun="subtablas N2"
                    arrowLabel="➜ N2:"
                    slotTitlePrefix="Subtabla N2"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Nivel 2: Bloque de Índices N2 */}
                  <IndexBlockCard
                    title={`ÍNDICE N2 (Subtabla [${doubleInfo.activeL1}])`}
                    badgeClass="badge-double"
                    physical={doubleInfo.l2Node.physical}
                    entries={doubleInfo.l2Entries}
                    keyPrefix="double"
                    gapNoun="punteros a datos"
                    arrowLabel="➜"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Bloques de Datos */}
                  <TargetDataBlocksGrid
                    entries={doubleInfo.l2Entries}
                    keyPrefix="double"
                    onSelectLogical={onSelectLogical}
                  />
                </div>
              </section>
            )}

            {/* RAMA 4: INDIRECTO TRIPLE (i_block[14]) */}
            {(activeTab === 'all' || activeTab === 'triple') && hasTriple && tripleInfo && (
              <section className="diagram-branch-section">
                <div className="branch-section-header">
                  <div className="section-title-wrap">
                    <LuLayers className="branch-icon icon-triple" />
                    <h4>
                      Indirecto Triple (3 niveles): <code>i_block[14]</code> (~1.074 mil millones ·
                      4 TB)
                    </h4>
                  </div>
                  <div className="branch-header-badges">
                    <span className="branch-stats-tag">
                      {fmt(Math.max(0, dataBlocks - BRANCH_FIRST_LOGICAL.triple))} bloques
                    </span>
                  </div>
                </div>

                <div className="branch-flow-row flow-multi-tier">
                  {/* Origen: Inodo [14] */}
                  <div className="diagram-source-block">
                    <div className="source-block-title">i_block[14]</div>
                    <div className="source-slots-list">
                      <div className={`source-slot-row ${isTripleActive ? 'active-slot' : ''}`}>
                        <span className="slot-name font-mono">[14]</span>
                        <span className="slot-arrow">➜</span>
                        <span className="slot-target font-mono">
                          {fmtHex(tripleInfo.l1Node.physical)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Nivel 1 */}
                  <IndexBlockCard
                    title="ÍNDICE N1 (Triple)"
                    badgeClass="badge-triple"
                    physical={tripleInfo.l1Node.physical}
                    entries={tripleInfo.l1Entries}
                    keyPrefix="triple-l1"
                    gapNoun="subtablas N2"
                    arrowLabel="➜ N2:"
                    slotTitlePrefix="Subtabla N2"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Nivel 2 */}
                  <IndexBlockCard
                    title={`ÍNDICE N2 (Subtabla [${tripleInfo.activeL1}])`}
                    badgeClass="badge-triple"
                    physical={tripleInfo.l2Node.physical}
                    entries={tripleInfo.l2Entries}
                    keyPrefix="triple-l2"
                    gapNoun="subtablas N3"
                    arrowLabel="➜ N3:"
                    slotTitlePrefix="Subtabla N3"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Nivel 3 */}
                  <IndexBlockCard
                    title={`ÍNDICE N3 (Subtabla [${tripleInfo.activeL2}])`}
                    badgeClass="badge-triple"
                    physical={tripleInfo.l3Node.physical}
                    entries={tripleInfo.l3Entries}
                    keyPrefix="triple"
                    gapNoun="punteros a datos"
                    arrowLabel="➜"
                    onSelectLogical={onSelectLogical}
                  />

                  <div className="diagram-connectors-bundle">
                    <LuArrowRight className="connector-bundle-icon" />
                  </div>

                  {/* Bloques de Datos */}
                  <TargetDataBlocksGrid
                    entries={tripleInfo.l3Entries}
                    keyPrefix="triple"
                    onSelectLogical={onSelectLogical}
                  />
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
