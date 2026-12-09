import { LuArrowRight, LuRoute } from 'react-icons/lu';
import { BLOCK_SIZE, type BlockResolution, type Branch } from '@/features/inodes/model/blockMap';
import { fmt, fmtHex } from '@/utils/format';
import { handleActivateKeyDown } from './IndexBlockCard';

const ROUTE_LABEL: Record<Branch, string> = {
  simple: 'Ind. Simple',
  double: 'Ind. Doble',
  triple: 'Ind. Triple',
};

interface ResolutionPathViewProps {
  resolution: BlockResolution;
  onSelectLogical: (logical: number) => void;
}

export function ResolutionPathView({ resolution, onSelectLogical }: ResolutionPathViewProps) {
  return (
    <section className="diagram-branch-section branch-highlighted">
      <div className="branch-section-header">
        <div className="section-title-wrap">
          <LuRoute className="branch-icon highlight-cyan" />
          <h4>Ruta Completa de Resolución: Bloque Lógico L = {fmt(resolution.logical)}</h4>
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

        <div className="flow-arrow-step">
          <LuArrowRight className="svg-flow-arrow" />
        </div>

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

        <div
          className="diagram-card block-card-data is-target-active"
          onClick={() => onSelectLogical(resolution.logical)}
          onKeyDown={(e) => handleActivateKeyDown(e, () => onSelectLogical(resolution.logical))}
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
  );
}
