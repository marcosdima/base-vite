import { useMemo } from 'react';
import { LuFileCode, LuInfo } from 'react-icons/lu';
import { FcbMetaDiagramRenderer } from '@/features/inodes/components/FcbMetaDiagramRenderer';
import {
  buildFcbMetadataItems,
  createInodeDisplayMetadata,
} from '@/features/inodes/model/fcbMetadata';
import { useStepNavigation } from '@/hooks/useStepNavigation';
import { PresentationCard } from '../components/PresentationCard';

const SAMPLE_DATA_BLOCKS = 12;

export function FcbAnatomySlide() {
  const metadata = useMemo(() => createInodeDisplayMetadata(SAMPLE_DATA_BLOCKS), []);
  const fields = useMemo(() => buildFcbMetadataItems(metadata, SAMPLE_DATA_BLOCKS, 0), [metadata]);
  const { index: activeIndex, goTo } = useStepNavigation({
    totalSteps: fields.length,
    enableVerticalArrowKeys: true,
  });
  const activeField = fields[activeIndex] ?? fields[0]!;

  return (
    <div className="pres-fcb-anatomy-grid">
      <PresentationCard as="aside" accent="blue" className="pres-fcb-menu-card">
        <div className="fcb-menu-head">
          <h3>
            <LuFileCode /> Estructura FCB / Inodo #{metadata.inode_number}
          </h3>
          <span className="fcb-dir-link font-mono">
            Directorio: {metadata.filename} → #{metadata.inode_number}
          </span>
        </div>

        <div className="fcb-field-list" role="tablist" aria-label="Campos del FCB">
          {fields.map((field, idx) => {
            const isSelected = field.id === activeField.id;
            return (
              <button
                key={field.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`fcb-field-btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => goTo(idx)}
              >
                <div className="fcb-btn-top">
                  <strong>{field.name}</strong>
                  <code className="font-mono">{field.fieldName}</code>
                </div>
                <span className="fcb-btn-val font-mono">{field.value}</span>
              </button>
            );
          })}
        </div>

        <div className="fcb-pointers-note font-mono">
          <span>Punteros a disco:</span>
          <strong>12 directos + ind. simple / doble / triple</strong>
        </div>
      </PresentationCard>

      <PresentationCard
        as="section"
        accent="purple"
        className="pres-fcb-detail-card"
        id="fcb-inline-inspector"
        aria-label={`Detalle visual de ${activeField.name}`}
      >
        <div className="fcb-detail-head">
          <div>
            <h3 className="fcb-detail-field-title font-mono">{activeField.fieldName}</h3>
            <span className="fcb-detail-sub">
              <strong>{activeField.name}</strong> · {activeField.techField}
            </span>
          </div>
          <span className="fcb-detail-hint">
            <LuInfo /> Tocá cada campo a la izquierda para inspeccionarlo
          </span>
        </div>

        <div key={`${activeField.id}-diagram`} className="fcb-detail-diagram fcb-panel-animated">
          <FcbMetaDiagramRenderer
            metaId={activeField.id}
            metadata={metadata}
            dataBlocks={SAMPLE_DATA_BLOCKS}
            indexBlocks={0}
          />
        </div>

        <div key={`${activeField.id}-bottom`} className="fcb-detail-bottom fcb-panel-animated">
          <div className="fcb-role-box">
            <strong>¿Para qué lo usa el sistema operativo?</strong>
            <p className="pres-prose-card">{activeField.kernelRole}</p>
          </div>
          <div className="fcb-cmd-box font-mono">
            <span>Comando Linux:</span>
            <code>{activeField.command}</code>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
