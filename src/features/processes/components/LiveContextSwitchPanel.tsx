import React from 'react';
import { LuArrowRight, LuCpu, LuFileText } from 'react-icons/lu';
import { getProcessArchitectureDetails } from '@/features/processes/model/pcbArchitecture';
import type { ProcessControlBlock, ProcessStateSnapshot } from '@/features/processes/model/types';

interface LiveContextSwitchPanelProps {
  snapshot: ProcessStateSnapshot;
  stepIndex: number;
  activeTransition: string | null;
  cpuWorkActive: boolean;
}

function PcbTransferCard({
  pcb,
  quantum,
  statusBadge,
  tone,
}: {
  pcb: ProcessControlBlock | undefined;
  quantum: number;
  statusBadge: string;
  tone: 'active' | 'saved' | 'waiting';
}) {
  if (!pcb) return null;
  const arch = getProcessArchitectureDetails(pcb);

  return (
    <div className={`cs-strip-pcb tone-${tone}`}>
      <div className="cs-strip-pcb-head">
        <div className="cs-strip-id">
          <LuFileText />
          <strong>PCB{pcb.pid === 1 ? '₁' : '₂'}</strong>
          <span className="cs-strip-pid">P{pcb.pid}</span>
        </div>
        <span className={`pcb-val badge-state badge-state-${pcb.state.toLowerCase()}`}>
          {pcb.state}
        </span>
      </div>

      <div className="cs-strip-status">{statusBadge}</div>

      <div className="cs-strip-kv-row font-mono">
        <span>
          PC: <strong>{arch.programCounter}</strong>
        </span>
        <span>
          AX: <strong>{arch.registers.ax}</strong>
        </span>
        <span>
          q:{' '}
          <strong>
            {pcb.quantum_used}/{quantum}
          </strong>
        </span>
      </div>
    </div>
  );
}

export const LiveContextSwitchPanel: React.FC<LiveContextSwitchPanelProps> = ({
  snapshot,
  stepIndex,
  activeTransition,
  cpuWorkActive,
}) => {
  const p1 = snapshot.pcbs[1];
  const p2 = snapshot.pcbs[2];

  const isSavingP1 = !cpuWorkActive && activeTransition === 'Interrumpir';
  const isDispatching = !cpuWorkActive && activeTransition === 'Despachar';
  const isDispatchingP1 = isDispatching && snapshot.running === 1;
  const isDispatchingP2 = isDispatching && snapshot.running === 2;

  const p1Tone =
    p1?.state === 'RUNNING' ? 'active' : isSavingP1 || stepIndex >= 2 ? 'saved' : 'waiting';
  const p2Tone = p2?.state === 'RUNNING' ? 'active' : 'waiting';

  const p1Badge =
    p1?.state === 'RUNNING'
      ? 'Estado en CPU (RUNNING)'
      : isSavingP1
        ? 'RUNNING → READY · Estado guardado en PCB₁'
        : stepIndex >= 2
          ? 'Contexto congelado en PCB₁ (READY)'
          : 'Inicializado en READY';

  const p2Badge =
    p2?.state === 'RUNNING'
      ? 'READY → RUNNING · Contexto cargado desde PCB₂'
      : 'Esperando turno en READY';

  let cpuCenterTitle = 'Cola READY lista (P1, P2)';
  let cpuCenterSub = 'Ningún proceso ocupa aún la CPU.';
  let arrowDir: 'from-p1' | 'to-p1' | 'to-p2' | 'idle' = 'idle';

  if (cpuWorkActive) {
    cpuCenterTitle = 'CPU ejecutando P1';
    cpuCenterSub = 'Avanzan PC y registros de P1 (consumiendo q = 2).';
    arrowDir = 'to-p1';
  } else if (isDispatchingP1) {
    cpuCenterTitle = 'Recargar estado desde PCB₁';
    cpuCenterSub = 'READY → RUNNING: carga PC y registros de P1 en la CPU.';
    arrowDir = 'to-p1';
  } else if (isSavingP1) {
    cpuCenterTitle = 'Guardar estado en PCB₁';
    cpuCenterSub = 'RUNNING → READY: guarda PC y registros de P1 antes de conmutar.';
    arrowDir = 'from-p1';
  } else if (isDispatchingP2) {
    cpuCenterTitle = 'Recargar estado desde PCB₂';
    cpuCenterSub = 'READY → RUNNING: restaura PCB₂ y P2 toma la CPU.';
    arrowDir = 'to-p2';
  }

  return (
    <div
      className="live-cs-strip"
      id="live-context-switch-panel"
      aria-label="Monitor de Cambio de Contexto en Vivo"
    >
      <PcbTransferCard pcb={p1} quantum={snapshot.quantum} statusBadge={p1Badge} tone={p1Tone} />

      <div
        className={`cs-strip-arrow ${arrowDir === 'from-p1' ? 'is-saving' : arrowDir === 'to-p1' ? 'is-loading' : ''}`}
        aria-hidden="true"
      >
        <LuArrowRight className={arrowDir === 'from-p1' ? 'flip-left' : ''} />
      </div>

      <div
        className={`cs-strip-cpu-box ${
          isSavingP1
            ? 'is-saving'
            : isDispatching
              ? 'is-reloading'
              : cpuWorkActive
                ? 'is-running'
                : ''
        }`}
      >
        <div className="cs-strip-cpu-top">
          <span className="cs-cpu-badge">
            <LuCpu /> {snapshot.running ? `CPU: P${snapshot.running}` : 'CPU libre'}
          </span>
          <span className="cs-q-pill font-mono">RR · q = {snapshot.quantum}</span>
        </div>
        <strong className="font-mono">{cpuCenterTitle}</strong>
        <span>{cpuCenterSub}</span>
      </div>

      <div
        className={`cs-strip-arrow ${arrowDir === 'to-p2' ? 'is-loading' : ''}`}
        aria-hidden="true"
      >
        <LuArrowRight />
      </div>

      <PcbTransferCard pcb={p2} quantum={snapshot.quantum} statusBadge={p2Badge} tone={p2Tone} />
    </div>
  );
};
