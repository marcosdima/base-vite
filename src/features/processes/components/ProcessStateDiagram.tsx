import { useState } from 'react';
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
  extraClass?: string;
  Icon: typeof LuInbox;
}> = [
  { state: 'NEW', titleEn: 'New', Icon: LuInbox },
  { state: 'READY', titleEn: 'Ready', Icon: LuList },
  { state: 'RUNNING', titleEn: 'Running', Icon: LuCpu },
  { state: 'TERMINATED', titleEn: 'Terminated', Icon: LuCircleCheck },
  {
    state: 'WAITING',
    titleEn: 'Waiting',
    extraClass: 'proc-node-waiting',
    Icon: LuClock,
  },
];

const TOKENS_PER_PAGE = 6;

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
  const [pageOverrides, setPageOverrides] = useState<
    Partial<Record<ProcessState, { count: number; page: number }>>
  >({});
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

    const showPriorityBadge = activeSnapshot.algorithm === 'PRIORITY';
    const tokenBadgeText = showPriorityBadge
      ? `p${p.priority}`
      : showBurstBadgeInTokens
        ? p.state === 'TERMINATED'
          ? `${p.burst_time}t`
          : `${p.remaining_time}t`
        : null;

    return (
      <div
        key={`proc-${p.pid}`}
        ref={registerTokenRef(p.pid)}
        className={`proc-token ${stateClass} ${isSelected ? 'selected proc-selected' : ''} ${
          isNext ? 'proc-next' : ''
        } ${allowPcbInspector ? '' : 'is-static'} ${tokenBadgeText ? 'has-burst' : ''}`.trim()}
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
        {tokenBadgeText && <small className="proc-token-burst">{tokenBadgeText}</small>}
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
        {STATE_NODES.map(({ state, titleEn, extraClass, Icon }) => {
          const isRunning = state === 'RUNNING';
          const runningClasses = isRunning
            ? `${runningPcb ? 'is-cpu-working' : ''} ${cpuWorkActive ? 'is-cpu-filling' : ''} ${
                isCpuTicking ? 'is-cpu-ticking' : ''
              }`.trim()
            : '';

          const stateList = processesByState[state];
          const totalPages = Math.max(1, Math.ceil(stateList.length / TOKENS_PER_PAGE));
          const override = pageOverrides[state];
          const rawPage =
            override && override.count === stateList.length ? override.page : totalPages - 1;
          const currentPage = Math.max(0, Math.min(totalPages - 1, rawPage));
          const visibleProcesses =
            totalPages > 1
              ? stateList.slice(currentPage * TOKENS_PER_PAGE, (currentPage + 1) * TOKENS_PER_PAGE)
              : stateList;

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
                {totalPages > 1 && (
                  <div
                    className="proc-carousel-dots"
                    role="tablist"
                    aria-label={`Páginas de procesos en ${titleEn}`}
                  >
                    {Array.from({ length: totalPages }, (_, pageIdx) => {
                      const isActive = pageIdx === currentPage;
                      return (
                        <button
                          key={pageIdx}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Grupo ${pageIdx + 1} de ${totalPages} en ${titleEn}`}
                          title={`Grupo ${pageIdx + 1} de ${totalPages} (${stateList.length} procesos)`}
                          className={`proc-carousel-dot ${isActive ? 'is-active' : ''}`.trim()}
                          onClick={() =>
                            setPageOverrides((prev) => ({
                              ...prev,
                              [state]: { count: stateList.length, page: pageIdx },
                            }))
                          }
                        />
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="proc-list" id={`list-${state}`}>
                {visibleProcesses.map(renderProcessToken)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
