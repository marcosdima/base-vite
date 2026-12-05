import React from 'react';
import {
  LuActivity,
  LuArrowRightLeft,
  LuBinary,
  LuCpu,
  LuFileCode,
  LuFileText,
  LuShieldCheck,
  LuTimer,
} from 'react-icons/lu';
import { getProcessArchitectureDetails } from '../../../../features/simulations/processes/pcbArchitecture';
import type {
  ProcessControlBlock,
  SchedulingAlgorithm,
} from '../../../../features/simulations/processes/types';

interface CanonicalPcbCardProps {
  pcb: ProcessControlBlock;
  algorithm: SchedulingAlgorithm;
  quantum: number;
  mode: 'demo' | 'manual';
  onUpdateField?: (field: 'priority' | 'burst_time', delta: number) => void;
  onClose: () => void;
  onOpenContextSwitchModal?: () => void;
  onDragStart?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const STATE_NAMES_ES: Record<string, string> = {
  NEW: 'nuevo',
  READY: 'listo',
  RUNNING: 'corriendo (ejecutando)',
  WAITING: 'esperando (bloqueado)',
  TERMINATED: 'terminado',
};

export const CanonicalPcbCard: React.FC<CanonicalPcbCardProps> = ({
  pcb,
  algorithm,
  quantum,
  mode,
  onUpdateField,
  onClose,
  onOpenContextSwitchModal,
  onDragStart,
}) => {
  const arch = getProcessArchitectureDetails(pcb);
  const stateLabelEs = STATE_NAMES_ES[pcb.state] ?? pcb.state.toLowerCase();

  return (
    <div className="pcb-canonical-card">
      {/* 1. Header con Drag Handle */}
      <div
        className="inspector-header"
        role="presentation"
        onMouseDown={onDragStart}
        title="Arrastrar estructura PCB"
      >
        <div className="inspector-title">
          <LuFileText />
          <span>
            PCB · <strong id="pcb-pid-title">P{pcb.pid}</strong>
          </span>
          <span className="pcb-algo-pill">{algorithm}</span>
        </div>
        <div className="header-actions">
          {onOpenContextSwitchModal && (
            <button
              type="button"
              className="btn-context-switch-mini"
              title="Ver animación y mecanismo de Cambio de Contexto"
              onClick={onOpenContextSwitchModal}
            >
              <LuArrowRightLeft /> Cambio de Contexto
            </button>
          )}
          <button
            type="button"
            className="btn-inspector-close"
            id="btn-close-pcb"
            title="Cerrar inspector"
            onClick={onClose}
          >
            &times;
          </button>
        </div>
      </div>

      {/* 2. Celdas Canónicas Apiladas (Modelo Silberschatz & Cátedra) */}
      <div className="pcb-cell-stack">
        {/* Celda A: Process State */}
        <div className="pcb-cell pcb-cell-state">
          <div className="pcb-cell-label">
            <LuActivity />
            <span>process state (Estado del Proceso)</span>
          </div>
          <div className="pcb-cell-content">
            <span className="pcb-key">Estado:</span>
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
        </div>

        {/* Celda B: Program Counter */}
        <div className="pcb-cell pcb-cell-pc">
          <div className="pcb-cell-label">
            <LuBinary />
            <span>program counter (Contador de Programa)</span>
          </div>
          <div className="pcb-cell-content pcb-pc-row">
            <span className="pcb-code-pill">{arch.programCounter}</span>
            <span className="pcb-instruction-pill" title="Instrucción en CPU">
              {arch.currentInstruction}
            </span>
          </div>
        </div>

        {/* Celda C: CPU Registers */}
        <div className="pcb-cell pcb-cell-registers">
          <div className="pcb-cell-label">
            <LuCpu />
            <span>registers (Registros de CPU)</span>
            <span className="cell-note-pill">Salvan/Recargan en context switch</span>
          </div>
          <div className="pcb-regs-grid">
            <div className="reg-item">
              <span className="reg-name">AX:</span>
              <span className="reg-val">{arch.registers.ax}</span>
            </div>
            <div className="reg-item">
              <span className="reg-name">BX:</span>
              <span className="reg-val">{arch.registers.bx}</span>
            </div>
            <div className="reg-item">
              <span className="reg-name">SP:</span>
              <span className="reg-val">{arch.registers.sp}</span>
            </div>
            <div className="reg-item">
              <span className="reg-name">FLAGS:</span>
              <span className="reg-val reg-flags">{arch.registers.flags}</span>
            </div>
          </div>
        </div>

        {/* Celda D: CPU Scheduling Information */}
        <div className="pcb-cell pcb-cell-scheduling">
          <div className="pcb-cell-label">
            <LuTimer />
            <span>Información de Planificación de CPU</span>
          </div>
          <div className="pcb-scheduling-body">
            {algorithm === 'PRIORITY' && (
              <div className="pcb-field">
                <span className="pcb-key" title="La cátedra define: entero menor = mayor prioridad">
                  Prioridad (1-5):
                </span>
                <span className="pcb-val-group">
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
                </span>
              </div>
            )}

            <div className="pcb-field">
              <span className="pcb-key">
                {algorithm === 'SJF' || algorithm === 'SRTF' ? 'Ráfaga estimada:' : 'Ráfaga total:'}
              </span>
              <span className="pcb-val-group">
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
                <span className="unit-label">ticks</span>
              </span>
            </div>

            <div className="pcb-field">
              <span className="pcb-key">Tiempo restante:</span>
              <span className="pcb-val-group">
                <span className="pcb-val" id="pcb-remaining-val">
                  {pcb.remaining_time}
                </span>
                <span className="unit-label">ticks</span>
              </span>
            </div>

            {algorithm === 'RR' && (
              <div className="pcb-field">
                <span className="pcb-key">Quantum consumido:</span>
                <span className="pcb-val" id="pcb-quantum-val">
                  {pcb.quantum_used} / {quantum}
                </span>
              </div>
            )}

            {/* Barra de progreso de ráfaga consumida */}
            <div
              className="burst-progress-wrap"
              title={`Progreso: ${arch.accounting.completionPercentage}%`}
            >
              <div
                className="burst-progress-bar"
                style={{ width: `${arch.accounting.completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Celda E: Memory Limits */}
        <div className="pcb-cell pcb-cell-memory">
          <div className="pcb-cell-label">
            <LuShieldCheck />
            <span>memory limits (Límites de Memoria MMU)</span>
          </div>
          <div className="pcb-mem-row">
            <div className="mem-limit-box">
              <span className="mem-tag">Base:</span>
              <code>{arch.memoryLimits.base}</code>
            </div>
            <div className="mem-limit-box">
              <span className="mem-tag">Límite:</span>
              <code>{arch.memoryLimits.limit}</code>
            </div>
            <span className="mem-size-tag">({arch.memoryLimits.sizeKb} KB)</span>
          </div>
        </div>

        {/* Celda F: List of Open Files */}
        <div className="pcb-cell pcb-cell-files">
          <div className="pcb-cell-label">
            <LuFileCode />
            <span>list of open files (Información de E/S)</span>
          </div>
          <div className="pcb-files-list">
            {arch.openFiles.map((file) => (
              <div key={file.fd} className="pcb-file-item">
                <span className="fd-pill">fd {file.fd}</span>
                <span className="fd-target" title={file.target}>
                  {file.target}
                </span>
                <span className="fd-mode">[{file.mode}]</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
