import { LuArrowRight, LuCpu, LuFileCode } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

const PCB_CANONICAL_FIELDS = [
  { key: 'process state', desc: 'Estado actual (NEW, READY, RUNNING…)' },
  { key: 'process number', desc: 'Identificador único del proceso (PID)' },
  { key: 'program counter', desc: 'Dirección de la próxima instrucción' },
  { key: 'CPU registers', desc: 'Acumuladores, SP y flags / PSW' },
  { key: 'CPU scheduling', desc: 'Prioridad, punteros a colas y parámetros' },
  { key: 'memory limits', desc: 'Registros base/límite o tablas de páginas' },
  { key: 'accounting info', desc: 'Tiempo de CPU usado, límites y cuenta' },
  { key: 'list of open files', desc: 'Descriptores abiertos y dispositivos E/S' },
] as const;

export function ProcessMemoryPcbSlide() {
  return (
    <div className="pres-proc-theory-grid">
      <PresentationCard accent="purple" className="proc-left-card">
        <div className="proc-intro-block">
          <h3>
            <LuCpu /> ¿Qué es un Proceso?
          </h3>
          <p>
            Un proceso es un <strong>programa en ejecución</strong>: una entidad activa en memoria
            que incluye <strong>contador de programa</strong>, <strong>stack</strong> y{' '}
            <strong>sección de datos</strong>, a diferencia de un archivo ejecutable en disco
            (entidad pasiva).
          </p>

          <div className="proc-vs-pills">
            <div className="vs-box">
              <strong>Programa</strong>
              <span>Archivo ejecutable pasivo en disco</span>
            </div>
            <LuArrowRight />
            <div className="vs-box is-active">
              <strong>Proceso</strong>
              <span>Entidad activa cargada en memoria + CPU</span>
            </div>
          </div>
        </div>

        <div className="proc-memory-block" aria-label="Diagrama Proceso en memoria">
          <div className="proc-mem-head">
            <strong>Proceso en memoria</strong>
            <span>Espacio de direcciones lógico</span>
          </div>

          <div className="proc-mem-layout">
            <div className="mem-axis-col font-mono">
              <span>max</span>
              <span className="mem-axis-line" />
              <span>0</span>
            </div>

            <div className="mem-stack-visual font-mono">
              <div className="mem-seg seg-stack">
                <strong>stack</strong>
                <span>↓ Variables locales, parámetros y direcciones de retorno</span>
              </div>

              <div className="mem-seg seg-free">
                <strong>↓ Espacio libre compartido ↑</strong>
                <span>
                  Zona virtual sin asignar que permite crecer dinámicamente al <code>stack</code>{' '}
                  hacia abajo y al <code>heap</code> hacia arriba sin colisionar
                </span>
              </div>

              <div className="mem-seg seg-heap">
                <strong>heap</strong>
                <span>↑ Memoria asignada dinámicamente en ejecución</span>
              </div>

              <div className="mem-seg seg-data">
                <strong>data</strong>
                <span>Variables globales y estáticas</span>
              </div>

              <div className="mem-seg seg-text">
                <strong>text</strong>
                <span>Código ejecutable (instrucciones)</span>
              </div>
            </div>
          </div>
        </div>
      </PresentationCard>

      <PresentationCard accent="blue" className="pres-pcb-structure-card">
        <div className="pcb-struct-head">
          <div>
            <h3>
              <LuFileCode /> Bloque de Control de Proceso (PCB)
            </h3>
            <p>
              Estructura del sistema operativo que almacena toda la información asociada a cada
              proceso para suspenderlo y reanudarlo sin pérdida de contexto.
            </p>
          </div>
          <span className="pcb-struct-badge font-mono">PCB</span>
        </div>

        <div className="pcb-kernel-grid" aria-label="Campos canónicos del PCB">
          {PCB_CANONICAL_FIELDS.map((field, idx) => (
            <div key={field.key} className="pcb-kernel-cell">
              <div className="pcb-cell-top">
                <span className="pcb-row-idx font-mono">{idx + 1}</span>
                <strong className="font-mono">{field.key}</strong>
              </div>
              <span>{field.desc}</span>
            </div>
          ))}
        </div>

        <div className="pcb-struct-footnote">
          Reúne las <strong>6 celdas del diagrama de bloques</strong> más{' '}
          <strong>planificación de CPU</strong> y <strong>contabilidad</strong> de la definición
          completa. El ciclo de vida en estados se muestra en la simulación siguiente.
        </div>
      </PresentationCard>
    </div>
  );
}
