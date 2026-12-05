import React from 'react';
import {
  LuArrowDown,
  LuArrowRightLeft,
  LuClock,
  LuCpu,
  LuLayers,
  LuShieldAlert,
  LuX,
  LuZap,
} from 'react-icons/lu';

interface ContextSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePid?: number | null;
}

export const ContextSwitchModal: React.FC<ContextSwitchModalProps> = ({
  isOpen,
  onClose,
  activePid,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="theory-modal-backdrop"
      id="context-switch-modal"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        className="modal-backdrop-dismiss"
        onClick={onClose}
        aria-label="Cerrar modal"
      />
      <div className="theory-modal-card context-switch-modal-card">
        {/* Header */}
        <div className="theory-modal-header">
          <div className="modal-title-group">
            <LuArrowRightLeft />
            <h3 id="context-switch-title">Mecanismo de Cambio de Contexto (Context Switch)</h3>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            id="btn-close-cs-modal"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            <LuX />
          </button>
        </div>

        <div className="theory-modal-body context-switch-body">
          {/* Subtítulo pedagógico */}
          <p className="cs-intro-lead">
            Cuando la CPU conmuta de un proceso a otro, el sistema operativo debe{' '}
            <strong>preservar el estado del proceso actual</strong> y{' '}
            <strong>restaurar el estado del nuevo proceso</strong> utilizando sus respectivos{' '}
            <strong>Bloques de Control de Proceso (PCB)</strong>.
          </p>

          {/* Diagrama Canónico de la Cátedra: P0 -> SO -> P1 */}
          <div className="cs-diagram-container">
            <div className="cs-process-col cs-col-p0">
              <div className="cs-col-header">
                <span className="cs-proc-badge">Proceso P₀</span>
                <span className="cs-sub">
                  {activePid !== undefined && activePid !== null ? `P${activePid}` : 'En ejecución'}
                </span>
              </div>
              <div className="cs-timeline-box cs-state-executing">
                <LuCpu />
                <span>Ejecutando instrucciones</span>
              </div>
              <div className="cs-timeline-arrow">
                <LuZap className="icon-interrupt" />
                <span>Interrupción / Syscall</span>
              </div>
              <div className="cs-timeline-box cs-state-idle">
                <LuClock />
                <span>Inactivo / Esperando en cola</span>
              </div>
              <div className="cs-timeline-arrow">
                <LuArrowDown />
              </div>
              <div className="cs-timeline-box cs-state-executing">
                <LuCpu />
                <span>Reanuda ejecución</span>
              </div>
            </div>

            <div className="cs-os-col">
              <div className="cs-col-header cs-os-header">
                <LuLayers />
                <span>Sistema Operativo & Despachador</span>
              </div>

              {/* Paso 1: Salvar P0 */}
              <div className="cs-os-action cs-action-save">
                <div className="cs-action-badge">Paso 1</div>
                <div className="cs-action-desc">
                  <strong>save state into PCB₀</strong>
                  <span>Guarda registros de CPU, Program Counter (PC) y PSW en el PCB₀</span>
                </div>
              </div>

              {/* Latencia de Despacho */}
              <div className="cs-dispatch-latency-pill">
                <LuClock />
                <span>Latencia de Despacho (Dispatch Latency) — Sobrecarga pura de CPU</span>
              </div>

              {/* Paso 2: Recargar P1 */}
              <div className="cs-os-action cs-action-reload">
                <div className="cs-action-badge">Paso 2</div>
                <div className="cs-action-desc">
                  <strong>reload state from PCB₁</strong>
                  <span>Recarga registros de CPU y Program Counter desde el PCB₁</span>
                </div>
              </div>
            </div>

            <div className="cs-process-col cs-col-p1">
              <div className="cs-col-header">
                <span className="cs-proc-badge">Proceso P₁</span>
                <span className="cs-sub">Siguiente en READY</span>
              </div>
              <div className="cs-timeline-box cs-state-idle">
                <LuClock />
                <span>En cola READY</span>
              </div>
              <div className="cs-timeline-arrow">
                <LuArrowDown />
              </div>
              <div className="cs-timeline-box cs-state-executing">
                <LuCpu />
                <span>Ejecutando instrucciones</span>
              </div>
              <div className="cs-timeline-arrow">
                <LuZap className="icon-interrupt" />
                <span>Interrupción / Quantum fin</span>
              </div>
              <div className="cs-timeline-box cs-state-idle">
                <LuClock />
                <span>Inactivo / Guardado</span>
              </div>
            </div>
          </div>

          {/* 3 Tareas Canónicas del Despachador */}
          <div className="cs-dispatcher-tasks-card">
            <h4>
              <LuShieldAlert /> Las 3 Tareas Específicas del Despachador (Dispatcher)
            </h4>
            <div className="cs-tasks-grid">
              <div className="cs-task-card">
                <div className="task-num">1</div>
                <div className="task-body">
                  <strong>Cambiar el Contexto</strong>
                  <p>
                    Guarda el estado del proceso desalojado en su PCB y carga el estado del nuevo
                    proceso elegido por el planificador.
                  </p>
                </div>
              </div>
              <div className="cs-task-card">
                <div className="task-num">2</div>
                <div className="task-body">
                  <strong>Cambiar a Modo Usuario</strong>
                  <p>
                    Modifica el bit de modo del procesador (PSW) de modo núcleo (kernel) a modo
                    usuario antes de ceder el control.
                  </p>
                </div>
              </div>
              <div className="cs-task-card">
                <div className="task-num">3</div>
                <div className="task-body">
                  <strong>Saltar a la Ubicación Adecuada</strong>
                  <p>
                    Brinca a la dirección de memoria indicada por el Program Counter restaurado para
                    reiniciar el programa.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Definiciones de la Cátedra */}
          <div className="cs-theory-summary-grid">
            <div className="cs-summary-item">
              <strong>Latencia de Despacho:</strong>
              <p>
                «Tiempo que toma al despachador detener un proceso e iniciar otro». Durante este
                lapso, la CPU no realiza cómputo útil (overhead puro del SO).
              </p>
            </div>
            <div className="cs-summary-item">
              <strong>¿Qué compone el &ldquo;Estado&rdquo; guardado?</strong>
              <p>
                Principalmente los <strong>registros de CPU</strong> (acumuladores, punteros de pila
                SP, códigos de condición/flags) y el <strong>Contador de Programa (PC)</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
