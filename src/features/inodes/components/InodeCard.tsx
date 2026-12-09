import { LuArrowRight, LuFileCode, LuFileText, LuInfo, LuLayers } from 'react-icons/lu';
import {
  BRANCHES,
  BRANCH_SLOT,
  type BlockMap,
  type BlockResolution,
  type Branch,
  DIRECT_COUNT,
} from '@/features/inodes/model/blockMap';
import type { FcbFieldSpec, InodeDisplayMetadata } from '@/features/inodes/model/fcbMetadata';
import { fmt, fmtHex } from '@/utils/format';
import { handleActivateKeyDown } from './diagram/IndexBlockCard';

const BRANCH_NAME: Record<Branch, string> = {
  simple: 'Ind. Simple [12]',
  double: 'Ind. Doble [13]',
  triple: 'Ind. Triple [14]',
};

interface InodeCardProps {
  map: BlockMap;
  metadata: InodeDisplayMetadata;
  dataBlocks: number;
  viewMode: 'pointers' | 'metadata';
  resolution: BlockResolution | null;
  metaItems: readonly FcbFieldSpec[];
  onChangeViewMode: (mode: 'pointers' | 'metadata') => void;
  onSelectLogical: (logical: number) => void;
  onSelectMeta: (metaId: string) => void;
}

export function InodeCard({
  map,
  metadata,
  dataBlocks,
  viewMode,
  resolution,
  metaItems,
  onChangeViewMode,
  onSelectLogical,
  onSelectMeta,
}: InodeCardProps) {
  return (
    <div className="inode-column">
      <div className="inode-card" id="inode-card">
        <div className="inode-header inode-header-compact">
          <div className="inode-header-title">
            <LuFileCode className="inode-icon" />
            <span className="inode-id">Inodo #{metadata.inode_number}</span>
          </div>
          <span className="inode-meta">FCB</span>
        </div>

        <div className="inode-view-switch" role="group" aria-label="Modo de vista del inodo">
          <button
            type="button"
            className={`btn-inode-switch ${viewMode === 'pointers' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('pointers')}
          >
            <LuLayers /> Punteros [0..14]
          </button>
          <button
            type="button"
            className={`btn-inode-switch ${viewMode === 'metadata' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('metadata')}
          >
            <LuFileText /> Metadatos (FCB)
          </button>
        </div>

        {viewMode === 'pointers' && (
          <div className="inode-pointers-list inode-stack-wrapper">
            {Array.from({ length: DIRECT_COUNT }, (_, i) => {
              const isAllocated = i < dataBlocks;
              const isActive = resolution?.route === 'direct' && resolution.slot === i;
              const phys = isAllocated ? map.directPhysical(i) : null;

              return (
                <div
                  key={`direct-${i}`}
                  className={`inode-stack-block pointer-item direct ${
                    isAllocated ? 'stack-direct' : 'stack-empty pointer-empty'
                  } ${isActive ? 'active-pointer' : ''}`}
                  id={`ptr-direct-${i}`}
                  title={
                    isAllocated
                      ? `Directo [${i}]: Bloque lógico ${i} ➜ Físico ${fmtHex(phys!)} (#${fmt(phys!)})`
                      : `Directo [${i}]: Sin asignar (NULL)`
                  }
                  onClick={() => {
                    if (isAllocated) onSelectLogical(i);
                  }}
                  onKeyDown={(e) => {
                    if (isAllocated) {
                      handleActivateKeyDown(e, () => onSelectLogical(i));
                    }
                  }}
                  role={isAllocated ? 'button' : undefined}
                  tabIndex={isAllocated ? 0 : undefined}
                >
                  <span className="stack-title ptr-title">Directo [{i}]</span>
                  <span className="ptr-arrow">
                    <LuArrowRight className="icon-arrow" />
                  </span>
                  <span className="stack-target ptr-target font-mono">
                    {isAllocated ? fmtHex(phys!) : 'NULL'}
                  </span>
                </div>
              );
            })}

            <div className="inode-pointers-divider" role="separator">
              <span>Indirectos [12..14]</span>
            </div>

            {BRANCHES.map((b) => {
              const isAllocated = map.isBranchAllocated(b, dataBlocks);
              const isActive = resolution?.route === b;
              const slot = BRANCH_SLOT[b];
              const node = map.node({ branch: b, path: [] });

              return (
                <div
                  key={`branch-ptr-${b}`}
                  className={`inode-stack-block pointer-item indirect-${slot - 11} ${
                    isAllocated ? `stack-indirect-${slot - 11}` : 'stack-empty pointer-empty'
                  } ${isActive ? 'active-pointer' : ''}`}
                  id={`ptr-indirect-${slot - 11}`}
                  title={
                    isAllocated
                      ? `${BRANCH_NAME[b]}: Raíz en ${fmtHex(node.physical)} (#${fmt(node.physical)}). Clic para seleccionar primer bloque.`
                      : `${BRANCH_NAME[b]}: Sin asignar (NULL).`
                  }
                  onClick={() => {
                    if (isAllocated) onSelectLogical(node.firstLogical);
                  }}
                  onKeyDown={(e) => {
                    if (isAllocated) {
                      handleActivateKeyDown(e, () => onSelectLogical(node.firstLogical));
                    }
                  }}
                  role={isAllocated ? 'button' : undefined}
                  tabIndex={isAllocated ? 0 : undefined}
                >
                  <span className="stack-title ptr-title">{BRANCH_NAME[b]}</span>
                  <span className="ptr-arrow">
                    <LuArrowRight className="icon-arrow" />
                  </span>
                  <span className="stack-target ptr-target font-mono">
                    {isAllocated ? fmtHex(node.physical) : 'NULL'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'metadata' && (
          <div className="inode-meta-list">
            <div className="meta-list-hint">
              <LuInfo />
              <span>Clic en un campo para ver su rol en el FCB</span>
            </div>
            {metaItems.map((item) => (
              <div
                key={item.id}
                className="meta-friendly-item"
                onClick={() => onSelectMeta(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => handleActivateKeyDown(e, () => onSelectMeta(item.id))}
                title={`Clic para ver explicación de ${item.name}`}
              >
                <div className="meta-item-top">
                  <span className="meta-title-friendly">{item.name}</span>
                  <LuInfo className="meta-click-icon" aria-hidden="true" />
                </div>
                <div className="meta-value-line font-mono">{item.value}</div>
                <div className="meta-summary-line">{item.summary}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
