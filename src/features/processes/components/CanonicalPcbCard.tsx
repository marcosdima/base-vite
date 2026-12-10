import React from 'react';
import {
  LuBinary,
  LuCpu,
  LuFileCode,
  LuFileText,
  LuShieldCheck,
  LuTimer,
  LuX,
} from 'react-icons/lu';
import { getProcessArchitectureDetails } from '@/features/processes/model/pcbArchitecture';
import type { ProcessControlBlock, SchedulingAlgorithm } from '@/features/processes/model/types';

interface CanonicalPcbCardProps {
  pcb: ProcessControlBlock;
  algorithm: SchedulingAlgorithm;
  quantum: number;
  agingInterval?: number | null;
  waitTicks?: number;
  mode: 'demo' | 'manual';
  onUpdateField?: (field: 'priority' | 'burst_time', delta: number) => void;
  onClose?: () => void;
  hideCloseButton?: boolean;
}

const STATE_NAMES_ES: Record<string, string> = {
  NEW: 'nuevo',
  READY: 'listo',
  RUNNING: 'corriendo',
  WAITING: 'esperando',
  TERMINATED: 'terminado',
};

export const CanonicalPcbCard: React.FC<CanonicalPcbCardProps> = ({
  pcb,
  algorithm,
  quantum,
  agingInterval = null,
  waitTicks = 0,
  mode,
  onUpdateField,
  onClose,
  hideCloseButton = false,
}) => {
  const arch = getProcessArchitectureDetails(pcb);
  const stateLabelEs = STATE_NAMES_ES[pcb.state] ?? pcb.state.toLowerCase();

  return (
    <div className="pcb-canonical-card">
      {/* 1. Cabecera limpia */}
      <div className="inspector-header">
        <div className="inspector-title">
          <LuFileText />
          <span>
            PCB · <strong id="pcb-pid-title">P{pcb.pid}</strong>
          </span>
          <span className="pcb-algo-pill">{algorithm}</span>
        </div>
        {!hideCloseButton && onClose && (
          <button
            type="button"
            className="btn-inspector-close"
            id="btn-close-pcb"
            title="Cerrar inspector"
            aria-label="Cerrar inspector de PCB"
            onClick={onClose}
          >
            <LuX />
          </button>
        )}
      </div>

      <div className="pcb-card-body">
        {/* 2. Bloque principal: Estado y Planificación */}
        <section className="pcb-primary-section" aria-label="Estado y planificación del proceso">
          <div className="pcb-status-banner">
            <span className="pcb-status-caption" title="process state">
              Estado
            </span>
            <div className="pcb-state-badge-wrap">
              <span
                className={`pcb-val badge-state badge-state-${pcb.state.toLowerCase()}`}
                id="pcb-state-val"
              >
                {pcb.state}
              </span>
              <span className="pcb-state-subtitle">({stateLabelEs})</span>
            </div>
          </div>

          <div className="pcb-metrics-grid">
            <div className="pcb-metric-box">
              <span
                className="pcb-key"
                title={
                  algorithm === 'SJF' || algorithm === 'SRTF'
                    ? 'En ejercicios de Gantt se asume conocida la próxima ráfaga; en un SO real se estima con Sₙ₊₁ = w·Tₙ + (1 − w)·Sₙ'
                    : 'Duración total de la ráfaga de CPU asignada en el modelo de Gantt'
                }
              >
                <LuTimer aria-hidden="true" />{' '}
                {algorithm === 'SJF' || algorithm === 'SRTF' ? 'Ráfaga estimada:' : 'Ráfaga total:'}
              </span>
              <div className="pcb-val-group">
                {mode === 'manual' && pcb.state === 'NEW' && onUpdateField && (
                  <button
                    type="button"
                    className="btn-pcb-step"
                    title="Reducir ráfaga"
                    onClick={() => onUpdateField('burst_time', -1)}
                  >
                    -
                  </button>
                )}
                <span className="pcb-val" id="pcb-burst-val">
                  {pcb.burst_time}
                </span>
                {mode === 'manual' && pcb.state === 'NEW' && onUpdateField && (
                  <button
                    type="button"
                    className="btn-pcb-step"
                    title="Aumentar ráfaga"
                    onClick={() => onUpdateField('burst_time', 1)}
                  >
                    +
                  </button>
                )}
                <span
                  className="unit-label"
                  title="1 tick = 1 unidad discreta de CPU (equivalente a las unidades enteras del Gantt)"
                >
                  ticks
                </span>
              </div>
            </div>

            <div className="pcb-metric-box">
              <span className="pcb-key">Tiempo restante:</span>
              <div className="pcb-val-group">
                <span className="pcb-val" id="pcb-remaining-val">
                  {pcb.remaining_time}
                </span>
                <span
                  className="unit-label"
                  title="1 tick = 1 unidad discreta de CPU (equivalente a las unidades enteras del Gantt)"
                >
                  ticks
                </span>
              </div>
            </div>

            {algorithm === 'PRIORITY' && (
              <div className="pcb-metric-box pcb-metric-wide">
                <span className="pcb-key" title="Entero menor = mayor prioridad">
                  Prioridad (1-5):
                </span>
                <div className="pcb-val-group">
                  {mode === 'manual' && pcb.state !== 'TERMINATED' && onUpdateField && (
                    <button
                      type="button"
                      className="btn-pcb-step"
                      title="Mayor prioridad"
                      onClick={() => onUpdateField('priority', -1)}
                    >
                      -
                    </button>
                  )}
                  <span className="pcb-val" id="pcb-priority-val">
                    {pcb.priority}
                  </span>
                  {mode === 'manual' && pcb.state !== 'TERMINATED' && onUpdateField && (
                    <button
                      type="button"
                      className="btn-pcb-step"
                      title="Menor prioridad"
                      onClick={() => onUpdateField('priority', 1)}
                    >
                      +
                    </button>
                  )}
                  <span className="prio-rule-hint">(1 = máxima)</span>
                </div>
                {agingInterval !== null && (
                  <span className="pcb-aging-hint">
                    Aging activo (+1 cada {agingInterval}t
                    {pcb.state === 'READY' && pcb.priority > 1
                      ? ` · espera ${waitTicks}/${agingInterval}t`
                      : ''}
                    )
                  </span>
                )}
              </div>
            )}

            {algorithm === 'RR' && (
              <div className="pcb-metric-box pcb-metric-wide">
                <span className="pcb-key">Quantum consumido:</span>
                <span className="pcb-val" id="pcb-quantum-val">
                  {pcb.quantum_used} / {quantum}
                </span>
              </div>
            )}
          </div>

          <div className="pcb-progress-row">
            <div
              className="burst-progress-wrap"
              title={`Progreso: ${arch.accounting.completionPercentage}%`}
            >
              <div
                className="burst-progress-bar"
                style={{ width: `${arch.accounting.completionPercentage}%` }}
              />
            </div>
            <span className="pcb-progress-pct">
              {arch.accounting.cpuTimeUsed}/{pcb.burst_time} ({arch.accounting.completionPercentage}
              %)
            </span>
          </div>

          {(algorithm === 'SJF' || algorithm === 'SRTF') && (
            <p className="pcb-model-note">
              Modelo de Gantt: 1 <code>tick</code> = 1 u. discreta y se asume conocida la próxima
              ráfaga; en un SO real se estima con{' '}
              <code>
                S<sub>n+1</sub>
              </code>
              .
            </p>
          )}
        </section>

        {/* 3. Bloque secundario: Estructura canónica del PCB en grilla 2x2 */}
        <section className="pcb-arch-section" aria-label="Estructura interna del PCB">
          <div className="pcb-arch-heading">Estructura interna del PCB</div>

          <div className="pcb-arch-grid">
            {/* Program Counter */}
            <div className="pcb-subcard">
              <div className="pcb-subcard-title">
                <LuBinary />
                <span>program counter</span>
              </div>
              <div className="pcb-pc-stack">
                <code className="pcb-code-pill">{arch.programCounter}</code>
                <span className="pcb-instruction-sub" title="Instrucción actual simulada">
                  {arch.currentInstruction}
                </span>
              </div>
            </div>

            {/* Límites de Memoria */}
            <div className="pcb-subcard">
              <div className="pcb-subcard-title">
                <LuShieldCheck />
                <span>memory limits</span>
                <span className="pcb-subcard-meta">
                  {pcb.state === 'TERMINATED' ? 'Liberada' : `${arch.memoryLimits.sizeKb} KB`}
                </span>
              </div>
              <div className="pcb-mem-stack">
                <div className="mem-limit-row">
                  <span className="mem-tag">Base</span>
                  <code>{arch.memoryLimits.base}</code>
                </div>
                <div className="mem-limit-row">
                  <span className="mem-tag">Límite</span>
                  <code>{arch.memoryLimits.limit}</code>
                </div>
              </div>
            </div>

            {/* Registros de CPU */}
            <div className="pcb-subcard pcb-subcard-wide">
              <div className="pcb-subcard-title">
                <LuCpu />
                <span>registers (Registros de CPU)</span>
              </div>
              <div className="pcb-regs-grid">
                <div className="reg-item">
                  <span className="reg-name">AX</span>
                  <span className="reg-val">{arch.registers.ax}</span>
                </div>
                <div className="reg-item">
                  <span className="reg-name">BX</span>
                  <span className="reg-val">{arch.registers.bx}</span>
                </div>
                <div className="reg-item">
                  <span className="reg-name">SP</span>
                  <span className="reg-val">{arch.registers.sp}</span>
                </div>
                <div className="reg-item">
                  <span className="reg-name">PSW</span>
                  <span className="reg-val reg-flags">{arch.registers.flags}</span>
                </div>
              </div>
            </div>

            {/* Archivos abiertos */}
            <div className="pcb-subcard pcb-subcard-wide">
              <div className="pcb-subcard-title">
                <LuFileCode />
                <span>list of open files</span>
              </div>
              <div className="pcb-files-list">
                {arch.openFiles.length === 0 ? (
                  <div className="pcb-file-item pcb-file-item-empty">
                    <span className="fd-pill">exit</span>
                    <span className="fd-target">
                      Recursos liberados por el SO (archivos cerrados; conserva métricas y retorno
                      vía wait)
                    </span>
                  </div>
                ) : (
                  arch.openFiles.map((file) => (
                    <div key={file.fd} className="pcb-file-item">
                      <span className="fd-pill">fd {file.fd}</span>
                      <span className="fd-target" title={file.target}>
                        {file.target}
                      </span>
                      <span className="fd-mode">{file.mode}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
