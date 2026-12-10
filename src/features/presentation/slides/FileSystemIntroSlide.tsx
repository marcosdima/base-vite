import { LuDatabase, LuFileText, LuFolderOpen, LuHardDrive, LuTerminal } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

const ALLOCATION_METHODS = [
  {
    name: '1. Contigua',
    summary: 'Bloques físicos consecutivos sobre el disco',
    tone: 'is-amber',
  },
  {
    name: '2. Ligada / FAT',
    summary: 'Bloques enlazados entre sí o mediante tabla FAT',
    tone: 'is-purple',
  },
  {
    name: '3. Indexada (Inodos)',
    summary: 'Estructura con apuntadores directos e indirectos',
    tone: 'is-green',
  },
] as const;

export function FileSystemIntroSlide() {
  return (
    <div className="pres-fs-intro-layout">
      <div className="pres-fs-cards-row">
        <PresentationCard accent="blue" className="fs-concept-card">
          <h3>
            <LuHardDrive /> Persistencia
          </h3>
          <p>
            Los programas trabajan en memoria volátil, pero necesitan guardar información en{' '}
            <strong>almacenamiento secundario (no volátil)</strong>, como los discos, para que
            sobreviva.
          </p>
        </PresentationCard>

        <PresentationCard accent="blue" className="fs-concept-card">
          <h3>
            <LuFileText /> Archivo
          </h3>
          <p>
            Es la <strong>unidad de almacenamiento lógico</strong> que agrupa una{' '}
            <strong>colección de información relacionada</strong>.
          </p>
        </PresentationCard>

        <PresentationCard accent="purple" className="fs-concept-card">
          <h3>
            <LuTerminal /> ¿Directo al disco?
          </h3>
          <p>
            <strong>No.</strong> Los programas interactúan mediante una interfaz uniforme de
            llamadas al sistema (<code>open</code>, <code>read</code>, etc.).
          </p>
        </PresentationCard>

        <PresentationCard accent="green" className="fs-concept-card">
          <h3>
            <LuDatabase /> Bloque de Control (FCB)
          </h3>
          <p>
            Estructura en disco que guarda los metadatos del archivo (permisos, fechas, propietario,
            tamaño) y <strong>los bloques de datos o apuntadores a ellos</strong>.
          </p>
        </PresentationCard>

        <PresentationCard accent="amber" className="fs-concept-card">
          <h3>
            <LuFolderOpen /> Directorio
          </h3>
          <p>
            Estructura del sistema de archivos que actúa como{' '}
            <strong>índice de correspondencia</strong> entre el{' '}
            <strong>nombre legible del archivo</strong> y su referencia al <strong>FCB</strong>.
          </p>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="blue" className="pres-fs-alloc-card">
        <div className="fs-alloc-hub">
          <strong>¿Cómo se acomodan esos bloques?</strong>
          <span>Métodos de asignación en disco</span>
        </div>

        <svg
          className="fs-alloc-arrows"
          viewBox="0 0 900 54"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="fs-arrow-head"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>
          <path
            d="M 450 2 L 450 22 L 150 22 L 150 48"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            markerEnd="url(#fs-arrow-head)"
          />
          <path
            d="M 450 2 L 450 48"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            markerEnd="url(#fs-arrow-head)"
          />
          <path
            d="M 450 2 L 450 22 L 750 22 L 750 48"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            markerEnd="url(#fs-arrow-head)"
          />
        </svg>

        <div className="fs-alloc-targets" aria-label="Tipos de asignación en disco">
          {ALLOCATION_METHODS.map((method) => (
            <div key={method.name} className={`fs-alloc-target ${method.tone}`}>
              <strong>{method.name}</strong>
              <span>{method.summary}</span>
            </div>
          ))}
        </div>
      </PresentationCard>
    </div>
  );
}
