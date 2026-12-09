import { LuLayers } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

const EXT_FRAG_DISK = [
  { id: 0, lbl: 'A0', state: 'used-a' },
  { id: 1, lbl: 'A1', state: 'used-a' },
  { id: 2, lbl: 'libre', state: 'free' },
  { id: 3, lbl: 'B0', state: 'used-b' },
  { id: 4, lbl: 'B1', state: 'used-b' },
  { id: 5, lbl: 'libre', state: 'free' },
  { id: 6, lbl: 'C0', state: 'used-c' },
  { id: 7, lbl: 'libre', state: 'free' },
  { id: 8, lbl: 'libre', state: 'free' },
  { id: 9, lbl: 'D0', state: 'used-b' },
] as const;

export function DiskFragmentationSlide() {
  return (
    <div className="pres-frag-layout">
      <div className="pres-frag-pair">
        <PresentationCard accent="amber">
          <div className="frag-head">
            <h3>1. Fragmentación Externa</h3>
            <span className="frag-badge is-amber">Asignación contigua</span>
          </div>
          <p>
            El disco posee suficientes bloques libres en suma, pero están{' '}
            <strong>dispersos en huecos no contiguos</strong>. Un archivo nuevo que requiere bloques
            contiguos no puede ubicarse aunque exista capacidad total.
          </p>

          <div className="frag-visual-box">
            <span className="mini-box-title">
              Ejemplo: 4 bloques libres totales, pero máximo 2 contiguos (no entra archivo de 3):
            </span>
            <div className="frag-disk-strip font-mono">
              {EXT_FRAG_DISK.map((cell) => (
                <div key={cell.id} className={`frag-cell ${cell.state}`}>
                  <small>#{cell.id}</small>
                  <strong>{cell.lbl}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="frag-note is-ok">
            <strong>En asignación indexada (Inodos):</strong> desaparece la fragmentación externa
            porque cada bloque lógico puede asignarse en cualquier bloque libre del disco.
          </div>
        </PresentationCard>

        <PresentationCard accent="blue">
          <div className="frag-head">
            <h3>2. Fragmentación Interna</h3>
            <span className="frag-badge is-blue">Bloques de tamaño fijo (4 KB)</span>
          </div>
          <p>
            Espacio asignado a un archivo pero <strong>sin utilizar dentro de un bloque</strong>.
            Como los datos se asignan en unidades de bloque completas, únicamente aparece en el{' '}
            <strong>último bloque de datos</strong>.
          </p>

          <div className="frag-visual-box">
            <span className="mini-box-title">
              Ejemplo: archivo con tamaño lógico de 5 KB en bloques de 4 KB (2 bloques asignados):
            </span>
            <div className="frag-internal-bars font-mono">
              <div className="int-block-card">
                <div className="int-blk-lbl">Bloque lógico L0 (4 KB)</div>
                <div className="int-bar">
                  <span className="int-used" style={{ width: '100%' }}>
                    4 KB datos útiles
                  </span>
                </div>
              </div>
              <div className="int-block-card">
                <div className="int-blk-lbl">Último bloque L1 (4 KB)</div>
                <div className="int-bar">
                  <span className="int-used" style={{ width: '25%' }}>
                    1 KB
                  </span>
                  <span className="int-waste" style={{ width: '75%' }}>
                    3 KB fragmentación interna
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="frag-note is-info">
            <strong>Tamaño lógico (size):</strong> el campo <code>size</code> del FCB marca el fin
            exacto (EOF) para no leer basura del espacio sobrante.
          </div>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="purple" className="pres-frag-footer">
        <div className="frag-footer-grid">
          <div>
            <strong>
              <LuLayers style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Overhead de índices ≠ Fragmentación:
            </strong>
            <span>
              Los bloques de índices (<code>N1</code>, <code>N2</code>, <code>N3</code>) son{' '}
              <strong>sobrecarga estructural</strong> necesaria para indexar, no fragmentación.
            </span>
          </div>
          <div>
            <strong>Manejo de espacio libre:</strong>
            <span>
              El SO rastrea los bloques disponibles mediante un <strong>mapa/vector de bits</strong>{' '}
              o una <strong>lista libre</strong> coherentes entre RAM y disco.
            </span>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
