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

const ROCK_FILE_BLOCKS = [
  {
    id: 'L0',
    title: 'Bloque L0 (4 KB)',
    usedPct: 100,
    usedLabel: '4 KB datos útiles',
    wastePct: 0,
  },
  {
    id: 'L1',
    title: 'Bloque L1 (4 KB)',
    usedPct: 100,
    usedLabel: '4 KB datos útiles',
    wastePct: 0,
  },
  {
    id: 'L2',
    title: 'Bloque L2 (4 KB)',
    usedPct: 100,
    usedLabel: '4 KB datos útiles',
    wastePct: 0,
  },
  {
    id: 'L3',
    title: 'Último bloque L3 (4 KB)',
    usedPct: 50,
    usedLabel: '2 KB datos',
    wastePct: 50,
  },
] as const;

export function DiskFragmentationSlide() {
  return (
    <div className="pres-frag-layout">
      <div className="pres-frag-pair">
        <PresentationCard accent="amber" className="frag-main-card">
          <div className="frag-head">
            <h3>1. Fragmentación Externa</h3>
            <span className="frag-badge is-amber">Asignación contigua</span>
          </div>
          <p className="pres-prose-lead">
            El disco posee suficientes bloques libres en suma, pero están <strong>dispersos</strong>{' '}
            en huecos no contiguos. Un archivo nuevo que requiere bloques contiguos no puede
            ubicarse aunque exista capacidad total.
          </p>

          <div className="frag-visual-box">
            <span className="mini-box-title">
              Ejemplo: 4 bloques libres totales, máximo 2 contiguos (no entra archivo de 3):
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
            <strong>En asignación ligada / FAT e indexada (Inodos):</strong> desaparece la
            fragmentación externa porque cada bloque lógico puede asignarse en cualquier bloque
            libre del disco.
          </div>
        </PresentationCard>

        <PresentationCard accent="blue" className="frag-main-card">
          <div className="frag-head">
            <h3>2. Fragmentación Interna</h3>
            <span className="frag-badge is-blue">Bloques de tamaño fijo (4 KB)</span>
          </div>
          <p className="pres-prose-lead">
            Espacio asignado a un archivo pero <strong>sin utilizar dentro de un bloque</strong>.
            Como el disco asigna unidades de bloque completas, únicamente aparece en el{' '}
            <strong>último bloque de datos</strong>.
          </p>

          <div className="frag-visual-box">
            <span className="mini-box-title">
              Supongamos el archivo <code>rock_del_programador.txt</code> (14 KB · 4 bloques = 16 KB
              asignados):
            </span>
            <div className="frag-internal-bars font-mono">
              {ROCK_FILE_BLOCKS.map((blk) => (
                <div key={blk.id} className="int-block-card">
                  <div className="int-blk-lbl">{blk.title}</div>
                  <div className="int-bar">
                    <span className="int-used" style={{ width: `${blk.usedPct}%` }}>
                      {blk.usedLabel}
                    </span>
                    {blk.wastePct > 0 && (
                      <span className="int-waste" style={{ width: `${blk.wastePct}%` }}>
                        2 KB frag. interna
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="frag-note is-info">
            <strong>Tamaño lógico (size):</strong> el campo <code>size</code> del FCB marca 14 KB
            (EOF) para leer exactamente hasta ahí sin consumir los 2 KB sobrantes.
          </div>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="purple" className="pres-frag-footer">
        <div className="frag-footer-grid">
          <div className="frag-footer-item">
            <strong>
              <LuLayers className="frag-footer-icon" />
              Overhead de índices ≠ Fragmentación:
            </strong>
            <span>
              Los bloques de índices (<code>N1</code>, <code>N2</code>, <code>N3</code>) son
              sobrecarga estructural necesaria para indexar, no fragmentación.
            </span>
          </div>
          <div className="frag-footer-item">
            <strong>Manejo de espacio libre:</strong>
            <span>
              El SO rastrea bloques disponibles mediante un <strong>mapa/vector de bits</strong> o
              una <strong>lista libre</strong> coherentes entre RAM y disco.
            </span>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
