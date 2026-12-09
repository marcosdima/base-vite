import { LuCircleCheck, LuClock, LuCpu, LuInbox, LuList } from 'react-icons/lu';
import { ARROW_CANONICAL_EN } from '@/features/processes/model/playbackEngine';
import type {
  ProcessControlBlock,
  ProcessState,
  ProcessStateSnapshot,
} from '@/features/processes/model/types';
import type { ArrowData } from '@/features/processes/motion/bezier';

export interface ProcessStateDiagramProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  diagramWrapRef: React.RefObject<HTMLDivElement | null>;
  arrows: readonly ArrowData[];
  activeTransition: string | null;
  processesByState: Record<ProcessState, ProcessControlBlock[]>;
  activeSnapshot: ProcessStateSnapshot;
  effectiveSelectedPid: number | null;
  allowPcbInspector: boolean;
  showBurstBadgeInTokens: boolean;
  cpuWorkActive: boolean;
  cpuWorkProgress: number;
  isCpuTicking: boolean;
  registerNodeRef: (state: ProcessState) => (el: HTMLDivElement | null) => void;
  registerTokenRef: (pid: number) => (el: HTMLDivElement | null) => void;
  onSelectPid: (pid: number) => void;
}

const STATE_NODES: ReadonlyArray<{
  state: ProcessState;
  titleEn: string;
  titleEs: string;
  extraClass?: string;
  Icon: typeof LuInbox;
}> = [
  { state: 'NEW', titleEn: 'New', titleEs: 'nuevo', Icon: LuInbox },
  { state: 'READY', titleEn: 'Ready', titleEs: 'listo', Icon: LuList },
  { state: 'RUNNING', titleEn: 'Running', titleEs: 'corriendo', Icon: LuCpu },
  { state: 'TERMINATED', titleEn: 'Terminated', titleEs: 'terminado', Icon: LuCircleCheck },
  {
    state: 'WAITING',
    titleEn: 'Waiting',
    titleEs: 'esperando',
    extraClass: 'proc-node-waiting',
    Icon: LuClock,
  },
];

export function ProcessStateDiagram({
  svgRef,
  diagramWrapRef,
  arrows,
  activeTransition,
  processesByState,
  activeSnapshot,
  effectiveSelectedPid,
  allowPcbInspector,
  showBurstBadgeInTokens,
  cpuWorkActive,
  cpuWorkProgress,
  isCpuTicking,
  registerNodeRef,
  registerTokenRef,
  onSelectPid,
}: ProcessStateDiagramProps) {
  const runningPcb = processesByState.RUNNING[0] ?? null;

  const renderProcessToken = (p: ProcessControlBlock) => {
    const isSelected = effectiveSelectedPid === p.pid;
    const isNext = p.state === 'READY' && activeSnapshot.next_scheduled === p.pid;
    const stateClass =
      p.state === 'RUNNING'
        ? 'proc-running'
        : p.state === 'WAITING'
          ? 'proc-waiting'
          : p.state === 'TERMINATED'
            ? 'proc-terminated'
            : '';

    return (
      <div
        key={`proc-${p.pid}`}
        ref={registerTokenRef(p.pid)}
        className={`proc-token ${stateClass} ${isSelected ? 'selected proc-selected' : ''} ${
          isNext ? 'proc-next' : ''
        } ${allowPcbInspector ? '' : 'is-static'} ${showBurstBadgeInTokens ? 'has-burst' : ''}`.trim()}
        id={`proc-token-${p.pid}`}
        onClick={allowPcbInspector ? () => onSelectPid(p.pid) : undefined}
        onKeyDown={
          allowPcbInspector
            ? (e) => {
                if (e.key === ' ') e.preventDefault();
                if (e.key === 'Enter' || e.key === ' ') onSelectPid(p.pid);
              }
            : undefined
        }
        title={allowPcbInspector ? `Proceso P${p.pid} (Clic para ver PCB)` : `Proceso P${p.pid}`}
        role={allowPcbInspector ? 'button' : undefined}
        tabIndex={allowPcbInspector ? 0 : undefined}
      >
        <span>P{p.pid}</span>
        {showBurstBadgeInTokens && (
          <small className="proc-token-burst">
            {p.state === 'TERMINATED' ? `${p.burst_time}t` : `${p.remaining_time}t`}
          </small>
        )}
      </div>
    );
  };

  return (
    <div className="proc-diagram-wrap" ref={diagramWrapRef}>
      <svg
        className={`proc-arrows ${activeTransition ? 'has-highlight' : ''}`}
        ref={svgRef}
        aria-hidden="true"
      >
        {arrows.map((arr, i) => {
          const isActive =
            activeTransition !== null && arr.label.toLowerCase() === activeTransition.toLowerCase();
          return (
            <g key={`arrow-geo-${i}`}>
              <path
                className={`arrow-line ${isActive ? 'arrow-active' : ''}`}
                d={arr.d}
                data-label={arr.label}
              />
              <path className={`arrow-head ${isActive ? 'arrow-active' : ''}`} d={arr.headPath} />
            </g>
          );
        })}

        {arrows.map((arr, i) => {
          const isActive =
            activeTransition !== null && arr.label.toLowerCase() === activeTransition.toLowerCase();
          const pillW = Math.max(58, arr.label.length * 7.1 + 18);
          const pillH = 22;
          return (
            <g key={`arrow-label-${i}`} className="arrow-label-group">
              {ARROW_CANONICAL_EN[arr.label] && (
                <title>{`${arr.label} (${ARROW_CANONICAL_EN[arr.label]})`}</title>
              )}
              <rect
                className={`arrow-label-bg ${isActive ? 'arrow-active' : ''}`}
                x={arr.labelPos.x - pillW / 2}
                y={arr.labelPos.y - pillH / 2}
                width={pillW}
                height={pillH}
                rx={6}
                ry={6}
              />
              <text
                className={`arrow-label ${isActive ? 'arrow-active' : ''}`}
                x={arr.labelPos.x}
                y={arr.labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {arr.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="proc-diagram" id="proc-diagram">
        {STATE_NODES.map(({ state, titleEn, titleEs, extraClass, Icon }) => {
          const isRunning = state === 'RUNNING';
          const runningClasses = isRunning
            ? `${runningPcb ? 'is-cpu-working' : ''} ${cpuWorkActive ? 'is-cpu-filling' : ''} ${
                isCpuTicking ? 'is-cpu-ticking' : ''
              }`.trim()
            : '';

          return (
            <div
              key={state}
              ref={registerNodeRef(state)}
              className={`proc-node ${extraClass ?? ''} ${runningClasses}`.trim()}
              id={`node-${state}`}
              style={
                isRunning && cpuWorkActive
                  ? ({ '--cpu-fill': `${cpuWorkProgress}%` } as React.CSSProperties)
                  : undefined
              }
            >
              <div className="proc-node-header">
                <Icon />
                <span className="node-title-main">{titleEn}</span>
                <span className="node-title-sub">{titleEs}</span>
              </div>
              <div className="proc-list" id={`list-${state}`}>
                {processesByState[state].map(renderProcessToken)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
