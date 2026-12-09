import { LuHash, LuRoute } from 'react-icons/lu';
import type { AddressingBreakdown } from '@/features/inodes/model/addressBreakdown';
import { BLOCK_SIZE, type BlockResolution } from '@/features/inodes/model/blockMap';
import { fmt, fmtHex, formatBytes } from '@/utils/format';

interface LogicalAddressInspectorProps {
  dataBlocks: number;
  selectedLogical: number | null;
  logicalInput: string;
  resolution: BlockResolution | null;
  calcDetails: AddressingBreakdown | null;
  onSelectLogical: (logical: number | null) => void;
  onLogicalInputChange: (value: string) => void;
  onRawSelectedLogicalChange: (logical: number) => void;
  onOpenPathTab: () => void;
}

export function LogicalAddressInspector({
  dataBlocks,
  selectedLogical,
  logicalInput,
  resolution,
  calcDetails,
  onSelectLogical,
  onLogicalInputChange,
  onRawSelectedLogicalChange,
  onOpenPathTab,
}: LogicalAddressInspectorProps) {
  return (
    <section className="side-card inspect-card">
      <div className="card-header-row">
        <div className="card-title-wrap">
          <LuRoute className="card-icon" />
          <h4 className="inspect-route-title">
            {resolution ? calcDetails?.title : 'Direccionamiento'}
          </h4>
        </div>
      </div>

      <div className="logical-search-panel">
        <div className="search-panel-top">
          <label htmlFor="logical-block-search" className="search-label">
            <LuHash className="label-icon" />
            <span>Bloque lógico (L)</span>
          </label>
          <span className="search-range-pill">0 .. {dataBlocks > 0 ? fmt(dataBlocks - 1) : 0}</span>
        </div>

        <div className="search-input-group">
          <button
            type="button"
            className="btn-stepper btn-stepper-dec"
            onClick={() => onSelectLogical(Math.max(0, (selectedLogical ?? 0) - 1))}
            disabled={dataBlocks === 0 || (selectedLogical ?? 0) <= 0}
            aria-label="Bloque anterior"
            title="Bloque lógico anterior (L - 1)"
          >
            ◀
          </button>
          <div className="search-input-field">
            <span className="input-prefix font-mono">L =</span>
            <input
              type="number"
              id="logical-block-search"
              min={0}
              max={Math.max(0, dataBlocks - 1)}
              value={dataBlocks === 0 ? '0' : logicalInput}
              disabled={dataBlocks === 0}
              onChange={(e) => {
                const raw = e.target.value;
                onLogicalInputChange(raw);
                if (raw.trim() !== '') {
                  const val = parseInt(raw, 10);
                  if (!Number.isNaN(val)) {
                    const clamped = Math.max(0, Math.min(dataBlocks - 1, val));
                    onRawSelectedLogicalChange(clamped);
                  }
                }
              }}
              onBlur={() => {
                onLogicalInputChange(String(selectedLogical ?? 0));
              }}
              placeholder="0"
            />
          </div>
          <button
            type="button"
            className="btn-stepper btn-stepper-inc"
            onClick={() => onSelectLogical(Math.min(dataBlocks - 1, (selectedLogical ?? 0) + 1))}
            disabled={dataBlocks === 0 || (selectedLogical ?? 0) >= dataBlocks - 1}
            aria-label="Bloque siguiente"
            title="Bloque lógico siguiente (L + 1)"
          >
            ▶
          </button>
        </div>
      </div>

      {resolution ? (
        <div className="resolution-details-box">
          <div className="resolution-formula-box">
            <div className="formula-header">
              <span className="formula-lbl">Fórmula de direccionamiento:</span>
              <span className="formula-offset-tag">{calcDetails?.desc}</span>
            </div>
            {calcDetails?.offsetMath && (
              <code className="formula-code">{calcDetails.offsetMath}</code>
            )}
          </div>

          <div className="resolution-hops-list">
            <div className="hop-row hop-inode">
              <span className="hop-tag">Inodo</span>
              <span className="hop-addr font-mono">i_block[{resolution.slot}]</span>
              <span className="hop-meta">en RAM</span>
            </div>

            {resolution.hops.map((h, i) => (
              <div key={`res-hop-step-${i}`} className="hop-row hop-index">
                <span className="hop-tag">{h.level}</span>
                <span className="hop-addr font-mono">{fmtHex(h.physical)}</span>
                <span className="hop-meta font-mono">[{fmt(h.entry)}]</span>
              </div>
            ))}

            <div className="hop-row hop-data">
              <span className="hop-tag">Datos</span>
              <span className="hop-addr font-mono">{fmtHex(resolution.dataPhysical)}</span>
              <span className="hop-meta font-mono">
                {formatBytes(resolution.logical * BLOCK_SIZE)}
              </span>
            </div>
          </div>

          <div className="resolution-footer-row">
            <span className="cache-footnote">
              * Índices frecuentes residen en buffer/page cache.
            </span>
            <button type="button" className="btn-open-path-tab" onClick={onOpenPathTab}>
              Ver ruta
            </button>
          </div>
        </div>
      ) : (
        <p className="resolution-empty-text">
          {dataBlocks === 0
            ? 'Archivo vacío (0 B). Agregá bloques para inspeccionar la traducción.'
            : 'Seleccioná un bloque en el diagrama o ingresá L arriba.'}
        </p>
      )}
    </section>
  );
}
