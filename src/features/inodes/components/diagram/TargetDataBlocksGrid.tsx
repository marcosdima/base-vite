import { BLOCK_SIZE } from '@/features/inodes/model/blockMap';
import { fmt, fmtHex, formatBytes } from '@/utils/format';
import type { RepresentativeItem } from '@/utils/range';
import { handleActivateKeyDown } from './IndexBlockCard';

export interface TargetDataBlocksGridProps {
  entries: RepresentativeItem[];
  keyPrefix: string;
  showGapRange?: boolean;
  showCardTitle?: boolean;
  onSelectLogical: (logical: number) => void;
}

export function TargetDataBlocksGrid({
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
                  ? `··· [${entry.from}..{entry.to}]: ${fmt(entry.count)} bloques más ···`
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
