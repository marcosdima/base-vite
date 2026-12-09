import { fmt, fmtHex } from '@/utils/format';
import type { RepresentativeItem } from '@/utils/range';

export function handleActivateKeyDown(e: React.KeyboardEvent, callback: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    callback();
  }
}

export interface IndexBlockCardProps {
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

export function IndexBlockCard({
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
