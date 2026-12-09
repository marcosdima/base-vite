import React from 'react';
import { LuBookOpen, LuCircleCheck, LuClock, LuCpu, LuLayers, LuX } from 'react-icons/lu';

export type TheoryTab = 'fcfs' | 'rr' | 'sjf' | 'priority' | 'mlfq' | 'fundamentals';

interface TheoryModalProps {
  isOpen: boolean;
  activeTab: TheoryTab;
  onSelectTab: (tab: TheoryTab) => void;
  onClose: () => void;
}

export const TheoryModal: React.FC<TheoryModalProps> = ({
  isOpen,
  activeTab,
  onSelectTab,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="theory-modal-backdrop" id="theory-modal">
      <button
        type="button"
        className="modal-backdrop-dismiss"
        onClick={onClose}
        aria-label="Cerrar modal"
      />
      <div
        className="theory-modal-card theory-modal-wide"
        role="dialog"
        aria-labelledby="modal-title"
        aria-modal="true"
      >
        <div className="theory-modal-header">
          <div className="modal-title-group">
            <LuBookOpen />
            <h3 id="modal-title">Políticas del Planificador de Corto Plazo</h3>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            id="btn-close-modal"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            <LuX />
          </button>
        </div>

        <div className="theory-modal-tabs">
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'fcfs' ? 'active' : ''}`}
            onClick={() => onSelectTab('fcfs')}
          >
            FCFS / FIFO
          </button>
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'rr' ? 'active' : ''}`}
            onClick={() => onSelectTab('rr')}
          >
            Round Robin
          </button>
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'sjf' ? 'active' : ''}`}
            onClick={() => onSelectTab('sjf')}
          >
            SJF / SRTF
          </button>
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'priority' ? 'active' : ''}`}
            onClick={() => onSelectTab('priority')}
          >
            Prioridades
          </button>
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'mlfq' ? 'active' : ''}`}
            onClick={() => onSelectTab('mlfq')}
          >
            Colas Multinivel
          </button>
          <button
            type="button"
            className={`btn-modal-tab ${activeTab === 'fundamentals' ? 'active' : ''}`}
            onClick={() => onSelectTab('fundamentals')}
          >
            Fundamentos y Criterios
          </button>
        </div>

        <div className="theory-modal-body">
          {activeTab === 'fcfs' && (
            <div className="theory-tab-content active" id="tab-content-fcfs">
              <h4>First-Come, First-Served (FCFS / FIFO)</h4>
              <span className="algo-badge">No Apropiativo (Cooperativo)</span>
              <p>
                Los procesos se atienden estrictamente por orden de llegada a la cola de{' '}
                <code>READY</code> (<code>listo</code>). Cuando un proceso recibe la CPU, conserva
                el procesador hasta terminar su ejecución o pasar a espera de E/S.
              </p>

              <div className="theory-formula-card">
                <strong>Caso de estudio (Efecto Convoy en las diapositivas):</strong>
                <p className="formula-desc">
                  <em>«Procesos cortos detrás de procesos largos»</em> con P₁ = 24, P₂ = 3 y P₃ = 3:
                </p>
                <div className="theory-example-grid">
                  <div className="ex-box ex-bad">
                    <span>Orden P₁, P₂, P₃:</span>
                    <code>T̄e = (0 + 24 + 27) / 3 = 17 ms</code>
                  </div>
                  <div className="ex-box ex-good">
                    <span>Orden P₂, P₃, P₁:</span>
                    <code>T̄e = (0 + 3 + 6) / 3 = 3 ms</code>
                  </div>
                </div>
              </div>

              <div className="theory-pros-cons">
                <div className="pro">
                  <strong>Ventaja:</strong> Implementación sencilla mediante una cola FIFO sin
                  sobrecarga de planificación.
                </div>
                <div className="con">
                  <strong>Desventaja:</strong> Efecto Convoy: un proceso CPU-bound largo retrasa
                  enormemente a procesos cortos detrás suyo.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rr' && (
            <div className="theory-tab-content active" id="tab-content-rr">
              <h4>Round Robin (Turno Rotatorio)</h4>
              <span className="algo-badge">Apropiativo por Temporizador</span>
              <p>
                Cada proceso recibe una pequeña unidad fija de tiempo llamada{' '}
                <strong>rebanada de tiempo</strong> o <strong>time quantum (q)</strong> (usualmente
                entre 10 y 100 ms). Al expirar el quantum, el proceso es interrumpido y reencolado
                al final de <code>READY</code>.
              </p>

              <div className="theory-formula-card">
                <strong>Propiedades cuantitativas e impacto en cambios de contexto:</strong>
                <ul className="theory-bullet-list">
                  <li>
                    Con <code>n</code> procesos en cola y quantum <code>q</code>: cada proceso
                    recibe <strong>1/n de CPU</strong> en bloques ≤ <code>q</code>, y ningún proceso
                    espera más de <strong>(n − 1)q</strong> unidades.
                  </li>
                  <li>
                    Para un proceso de duración <strong>10</strong>: si <code>q = 12</code> hay{' '}
                    <strong>0</strong> cambios de contexto; si <code>q = 6</code> hay{' '}
                    <strong>1</strong>; si <code>q = 1</code> hay <strong>9 cambios</strong>{' '}
                    (sobrecarga excesiva).
                  </li>
                </ul>
              </div>

              <div className="theory-pros-cons">
                <div className="pro">
                  <strong>Ventaja:</strong> Excelente tiempo de respuesta para sistemas de tiempo
                  compartido e interactivos; evita la hambruna.
                </div>
                <div className="con">
                  <strong>Desventaja:</strong> Si <code>q</code> es muy chico, domina la sobrecarga
                  del cambio de contexto; la mayoría de las ráfagas deben ser menores que{' '}
                  <code>q</code>. Si <code>q</code> es muy grande, degenera en FCFS.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sjf' && (
            <div className="theory-tab-content active" id="tab-content-sjf">
              <h4>Shortest Job First (SJF) / SRTF</h4>
              <span className="algo-badge">
                No Apropiativo (SJF) · Apropiativo (SRTF) · Óptimo en espera
              </span>
              <p>Asigna el CPU al proceso con la próxima explosión (ráfaga) de CPU más corta:</p>
              <ul className="theory-bullet-list">
                <li>
                  <strong>SJF No Apropiativo:</strong> Una vez entregada la CPU, no se desaloja
                  hasta completar su ráfaga.
                </li>
                <li>
                  <strong>SRTF (Shortest-Remaining-Time-First):</strong> Variante apropiativa; si
                  arriba un proceso con menor tiempo restante que el proceso actual en{' '}
                  <code>RUNNING</code>, lo desaloja.
                </li>
              </ul>

              <div className="theory-formula-card">
                <strong>
                  Estimación exponencial de la próxima ráfaga (Cátedra / Silberschatz):
                </strong>
                <div className="formula-math-pill">
                  S<sub>n+1</sub> = w · T<sub>n</sub> + (1 − w) · S<sub>n</sub>
                  <span className="formula-alt">
                    (o τ<sub>n+1</sub> = α · t<sub>n</sub> + (1 − α) · τ<sub>n</sub>)
                  </span>
                </div>
                <p className="formula-desc">
                  <code>Tₙ</code> es la ráfaga real anterior, <code>Sₙ</code> la predicción previa y{' '}
                  <code>0 ≤ w ≤ 1</code> el factor de peso (si <code>w = 0</code> la historia
                  reciente no cuenta; si <code>w = 1</code> solo cuenta la última ráfaga real).
                </p>
              </div>

              <div className="theory-pros-cons">
                <div className="pro">
                  <strong>Ventaja:</strong> Es demostrablemente óptimo para minimizar el tiempo de
                  espera promedio (ej. en el caso clásico 0,2,4,5 logra T̄e = 4 en SJF y T̄e = 3 en
                  SRTF).
                </div>
                <div className="con">
                  <strong>Desventaja:</strong> No se conoce con certeza el largo de la siguiente
                  explosión de CPU y los procesos largos pueden sufrir hambruna.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'priority' && (
            <div className="theory-tab-content active" id="tab-content-priority">
              <h4>Planificación por Prioridades</h4>
              <span className="algo-badge">
                Entero menor = Mayor prioridad · Con o sin desalojo
              </span>
              <p>
                Se asocia un número de prioridad a cada proceso y la CPU se asigna al de mayor
                prioridad disponible en <code>READY</code>. La regla general de la cátedra establece
                que un <strong>entero más pequeño representa una prioridad más alta</strong> (1 es
                máxima, 5 mínima). Admite variantes tanto <strong>no apropiativa</strong> como{' '}
                <strong>apropiativa</strong> (desaloja si llega alguien más prioritario).
              </p>

              <div className="theory-pros-cons">
                <div className="pro">
                  <strong>Solución — Envejecer (Aging):</strong> Técnica para evitar el bloqueo
                  indefinido que incrementa gradualmente la prioridad de los procesos conforme
                  esperan en el sistema.
                </div>
                <div className="con">
                  <strong>Problema — Hambruna (Starvation):</strong> Los procesos de baja prioridad
                  pueden quedar relegados indefinidamente sin ejecutar nunca si siguen ingresando
                  procesos de alta prioridad.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mlfq' && (
            <div className="theory-tab-content active" id="tab-content-mlfq">
              <h4>Colas Multinivel (MLQ) y con Retroalimentación (MLFQ)</h4>
              <span className="algo-badge">5 Parámetros Canónicos</span>
              <p>
                En <strong>Colas Multinivel fijas (MLQ)</strong>, los procesos permanecen
                estáticamente en una cola según su tipo (ej. interactivos/foreground con RR y
                batch/background con FCFS). En <strong>Colas con Retroalimentación (MLFQ)</strong>,
                los procesos pueden migrar entre colas según su uso de CPU, implementando envejecer
                automáticamente.
              </p>

              <div className="theory-formula-card">
                <strong>Los 5 parámetros que definen un planificador MLFQ:</strong>
                <ol className="theory-ordered-list">
                  <li>Número de colas.</li>
                  <li>Algoritmos de planificación asignados a cada cola.</li>
                  <li>Método utilizado para determinar cuándo avanzar un proceso (subir).</li>
                  <li>Método utilizado para determinar cuándo retrasar un proceso (bajar).</li>
                  <li>
                    Método para determinar a qué cola entra un proceso cuando requiere servicio.
                  </li>
                </ol>
                <p className="formula-desc">
                  Ejemplo de clase: <strong>Q₀</strong> (RR 8 ms) → si no termina baja a{' '}
                  <strong>Q₁</strong> (RR 16 ms) → si no termina baja a <strong>Q₂</strong> (FCFS).
                </p>
              </div>
            </div>
          )}

          {activeTab === 'fundamentals' && (
            <div className="theory-tab-content active" id="tab-content-fundamentals">
              <h4>Fundamentos de Planificación y Criterios de Optimización</h4>
              <span className="algo-badge">Capítulos 3 y 5 · Material de Cátedra</span>

              <div className="fundamentals-grid">
                <div className="fund-card">
                  <h5>
                    <LuLayers /> Los 3 Planificadores
                  </h5>
                  <ul className="theory-bullet-list">
                    <li>
                      <strong>Largo plazo (Trabajos):</strong> Baja frecuencia (seg/min). Controla
                      el <em>grado de multiprogramación</em> y equilibra procesos{' '}
                      <strong>I/O-bound</strong> (ráfagas cortas) vs <strong>CPU-bound</strong>{' '}
                      (ráfagas largas).
                    </li>
                    <li>
                      <strong>Mediano plazo:</strong> Realiza <em>swap out / swap in</em> de
                      procesos ejecutados parcialmente para liberar memoria.
                    </li>
                    <li>
                      <strong>Corto plazo (CPU):</strong> Alta frecuencia (ms). Elige de{' '}
                      <code>listo</code> el siguiente proceso para la CPU.
                    </li>
                  </ul>
                </div>

                <div className="fund-card">
                  <h5>
                    <LuClock /> Las 4 Circunstancias de Planificación
                  </h5>
                  <ol className="theory-ordered-list">
                    <li>
                      <code>corriendo → esperando</code> (solicitud E/S)
                    </li>
                    <li>
                      <code>corriendo → listo</code> (interrupción de reloj)
                    </li>
                    <li>
                      <code>esperando → listo</code> (fin de E/S)
                    </li>
                    <li>
                      <code>corriendo → terminado</code> (salida)
                    </li>
                  </ol>
                  <p className="formula-desc">
                    <strong>No apropiativo:</strong> solo 1 y 4. <strong>Apropiativo:</strong>{' '}
                    también 2 y 3.
                  </p>
                </div>
              </div>

              <div className="theory-formula-card">
                <h5>
                  <LuCircleCheck /> Los 5 Criterios de Optimización Formales
                </h5>
                <div className="criteria-split">
                  <div className="crit-col crit-max">
                    <strong>Maximizar (↑):</strong>
                    <span>• Utilización de CPU (% ocupado)</span>
                    <span>• Rendimiento / Throughput (procesos / u. tiempo)</span>
                  </div>
                  <div className="crit-col crit-min">
                    <strong>Minimizar (↓):</strong>
                    <span>• Tiempo de vuelta (turnaround = T_fin − T_llegada)</span>
                    <span>• Tiempo de espera (suma de lapsos en cola READY)</span>
                    <span>• Tiempo de respuesta (hasta 1.ª respuesta)</span>
                  </div>
                </div>
              </div>

              <div className="theory-formula-card">
                <h5>
                  <LuCpu /> Transiciones Canónicas del Diagrama de Estados
                </h5>
                <p className="formula-desc">
                  <code>nuevo → listo</code> (admitted) · <code>listo → corriendo</code> (scheduler
                  dispatch) · <code>corriendo → listo</code> (interrupt) ·{' '}
                  <code>corriendo → esperando</code> (I/O or event wait) ·{' '}
                  <code>esperando → listo</code> (I/O or event completion) ·{' '}
                  <code>corriendo → terminado</code> (exit). Prohibido saltar directo de{' '}
                  <em>esperando</em> a <em>corriendo</em>.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
