import { LuInfo, LuX } from 'react-icons/lu';
import type { FcbFieldSpec, InodeDisplayMetadata } from '@/features/inodes/model/fcbMetadata';
import { FcbMetaDiagramRenderer } from './FcbMetaDiagramRenderer';

interface FcbMetaModalProps {
  selectedMeta: FcbFieldSpec | null;
  metadata: InodeDisplayMetadata;
  dataBlocks: number;
  indexBlocks: number;
  onClose: () => void;
}

export function FcbMetaModal({
  selectedMeta,
  metadata,
  dataBlocks,
  indexBlocks,
  onClose,
}: FcbMetaModalProps) {
  if (!selectedMeta) return null;

  return (
    <div className="inode-meta-modal-backdrop" id="meta-explanation-modal">
      <button
        type="button"
        className="modal-backdrop-dismiss"
        onClick={onClose}
        aria-label="Cerrar modal"
      />
      <div
        className="inode-meta-modal-card modal-mode-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="meta-modal-title"
      >
        <div className="inode-meta-modal-header">
          <div className="modal-title-group">
            <LuInfo className="modal-title-icon" />
            <div>
              <h3 id="meta-modal-title">{selectedMeta.name}</h3>
              <span className="modal-tech-tag">{selectedMeta.techField}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Cerrar ventana"
          >
            <LuX />
          </button>
        </div>

        <div className="inode-meta-modal-body">
          <div className="meta-modal-section">
            <div className="meta-title-mode-wrap">
              <h4 className="meta-title-mode-animated">{selectedMeta.fieldName}</h4>
            </div>

            <FcbMetaDiagramRenderer
              metaId={selectedMeta.id}
              metadata={metadata}
              dataBlocks={dataBlocks}
              indexBlocks={indexBlocks}
            />
          </div>

          <div className="meta-modal-section">
            <h4>¿Para qué lo usa el sistema operativo?</h4>
            <p>{selectedMeta.kernelRole}</p>
          </div>

          <div className="meta-modal-section meta-cmd-box">
            <span className="meta-cmd-label">Comando de referencia (Linux):</span>
            <code>{selectedMeta.command}</code>
          </div>
        </div>

        <div className="inode-meta-modal-footer">
          <button type="button" className="btn-modal-done" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
