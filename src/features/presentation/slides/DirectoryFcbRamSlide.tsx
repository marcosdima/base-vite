import { LuArrowRight, LuFileCode, LuFolderOpen } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

export function DirectoryFcbRamSlide() {
  return (
    <div className="pres-dir-layout">
      <div className="pres-dir-top-grid">
        <PresentationCard accent="blue">
          <div className="dir-card-head">
            <h3>
              <LuFolderOpen /> ¿Qué es un Directorio?
            </h3>
            <p className="pres-prose-card">
              Estructura del sistema de archivos que actúa como{' '}
              <strong>índice de correspondencia</strong> entre el{' '}
              <strong>nombre legible del archivo</strong> y su referencia al <strong>FCB</strong>.
            </p>
          </div>

          <div className="dir-impl-compare">
            <div className="dir-impl-box">
              <div className="impl-title">1. Lista lineal</div>
              <div className="impl-visual font-mono">
                <span>[so.txt | ptr]</span>
                <span>[notas.dat | ptr]</span>
              </div>
              <p>Simple de programar; búsqueda lineal lenta O(n) en directorios extensos.</p>
            </div>

            <div className="dir-impl-box is-fast">
              <div className="impl-title">2. Tabla de hash</div>
              <div className="impl-visual font-mono">
                <span>hash(nombre) → bucket → ptr</span>
              </div>
              <p>Reduce el tiempo de búsqueda; tamaño fijo y posibles colisiones.</p>
            </div>
          </div>
        </PresentationCard>

        <PresentationCard accent="green">
          <div className="dir-card-head">
            <h3>
              <LuFileCode /> Archivo y FCB (Inodo)
            </h3>
            <p className="pres-prose-card">
              Un <strong>archivo</strong> agrupa datos persistentes. El <strong>FCB</strong> (Inodo
              en UNIX) concentra sus metadatos y punteros físicos,{' '}
              <strong>sin almacenar el nombre</strong>.
            </p>
          </div>

          <div
            className="fcb-dissociation-diagram font-mono"
            aria-label="Separación entre directorio y FCB"
          >
            <div className="dissoc-box is-dir">
              <small>Directorio</small>
              <strong>&ldquo;documento.dat&rdquo;</strong>
              <span>Apunta a #24581</span>
            </div>
            <LuArrowRight />
            <div className="dissoc-box is-fcb">
              <small>FCB / Inodo #24581</small>
              <div className="dissoc-tags">
                <span>mode + ACL</span>
                <span>owners (2)</span>
                <span>timestamps (3)</span>
                <span>size</span>
                <span>block count</span>
                <span>punteros</span>
              </div>
            </div>
          </div>
        </PresentationCard>
      </div>

      <PresentationCard
        as="section"
        className="pres-ram-arch-card"
        aria-label="Estructuras en memoria al abrir y leer un archivo"
      >
        <div className="ram-arch-head">
          <h3>Operaciones sobre Archivos: RAM del Kernel vs. Disco</h3>
          <span className="ram-arch-sub">
            <code>open(nombre)</code> prepara las tablas en RAM una vez; luego{' '}
            <code>read(índice)</code> accede directo sin volver al directorio.
          </span>
        </div>

        <div className="ram-pipelines-stack">
          <div className="ram-pipeline-row is-open">
            <div className="pipe-op-badge font-mono">
              <strong>open(nombre)</strong>
              <span>Apertura inicial</span>
            </div>

            <div className="pipe-steps-grid">
              <div className="pipe-step-box">
                <span className="loc-tag is-disk">DISCO</span>
                <strong>1. Directorio</strong>
                <span>Resuelve el nombre y obtiene el número de FCB.</span>
              </div>
              <LuArrowRight />
              <div className="pipe-step-box">
                <span className="loc-tag is-ram">RAM</span>
                <strong>2. Tabla global abierta</strong>
                <span>Copia el FCB desde disco a la entrada compartida del sistema.</span>
              </div>
              <LuArrowRight />
              <div className="pipe-step-box">
                <span className="loc-tag is-ram">RAM</span>
                <strong>3. Tabla por proceso</strong>
                <span>Asigna un descriptor / índice local que apunta a la tabla global.</span>
              </div>
            </div>
          </div>

          <div className="ram-pipeline-row is-read">
            <div className="pipe-op-badge font-mono">
              <strong>read(índice)</strong>
              <span>Lectura posterior</span>
            </div>

            <div className="pipe-steps-grid">
              <div className="pipe-step-box">
                <span className="loc-tag is-ram">RAM</span>
                <strong>1. Tabla por proceso</strong>
                <span>Usa el índice/fd recibido sin consultar el directorio.</span>
              </div>
              <LuArrowRight />
              <div className="pipe-step-box">
                <span className="loc-tag is-ram">RAM</span>
                <strong>2. FCB en tabla global</strong>
                <span>Consulta los punteros y el tamaño del archivo ya en memoria.</span>
              </div>
              <LuArrowRight />
              <div className="pipe-step-box">
                <span className="loc-tag is-disk">DISCO</span>
                <strong>3. Bloques de datos</strong>
                <span>Lee el bloque físico correspondiente y entrega los bytes.</span>
              </div>
            </div>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
