import React from 'react';
import { LuArrowRight, LuLayers } from 'react-icons/lu';
import { fmtHex } from '@/utils/format';
import type { RepresentativeItem } from '@/utils/range';
import { IndexBlockCard, type IndexBlockCardProps } from './IndexBlockCard';
import { TargetDataBlocksGrid } from './TargetDataBlocksGrid';

export type IndirectTierSpec = Omit<IndexBlockCardProps, 'onSelectLogical'>;

export interface IndirectBranchSectionProps {
  iconClass: string;
  headerContent: React.ReactNode;
  statsLabel: string;
  sourceTitle: React.ReactNode;
  sourceSlotLabel: string;
  sourcePhysical: number;
  isSourceActive: boolean;
  tiers: readonly IndirectTierSpec[];
  targetEntries: RepresentativeItem[];
  targetKeyPrefix: string;
  multiTier?: boolean;
  onSelectLogical: (logical: number) => void;
}

/**
 * Shared data-driven visualizer section for single, double, and triple indirect inode branches.
 */
export function IndirectBranchSection({
  iconClass,
  headerContent,
  statsLabel,
  sourceTitle,
  sourceSlotLabel,
  sourcePhysical,
  isSourceActive,
  tiers,
  targetEntries,
  targetKeyPrefix,
  multiTier = false,
  onSelectLogical,
}: IndirectBranchSectionProps) {
  return (
    <section className="diagram-branch-section">
      <div className="branch-section-header">
        <div className="section-title-wrap">
          <LuLayers className={`branch-icon ${iconClass}`} />
          <h4>{headerContent}</h4>
        </div>
        <div className="branch-header-badges">
          <span className="branch-stats-tag">{statsLabel}</span>
        </div>
      </div>

      <div className={`branch-flow-row ${multiTier ? 'flow-multi-tier' : ''}`.trim()}>
        <div className="diagram-source-block">
          <div className="source-block-title">{sourceTitle}</div>
          <div className="source-slots-list">
            <div className={`source-slot-row ${isSourceActive ? 'active-slot' : ''}`}>
              <span className="slot-name font-mono">{sourceSlotLabel}</span>
              <span className="slot-arrow">➜</span>
              <span className="slot-target font-mono">{fmtHex(sourcePhysical)}</span>
            </div>
          </div>
        </div>

        {tiers.map((tier) => (
          <React.Fragment key={tier.keyPrefix}>
            <div className="diagram-connectors-bundle">
              <LuArrowRight className="connector-bundle-icon" />
            </div>
            <IndexBlockCard {...tier} onSelectLogical={onSelectLogical} />
          </React.Fragment>
        ))}

        <div className="diagram-connectors-bundle">
          <LuArrowRight className="connector-bundle-icon" />
        </div>

        <TargetDataBlocksGrid
          entries={targetEntries}
          keyPrefix={targetKeyPrefix}
          onSelectLogical={onSelectLogical}
        />
      </div>
    </section>
  );
}
