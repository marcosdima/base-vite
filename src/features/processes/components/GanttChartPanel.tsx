import React, { useMemo } from 'react';
import {
  LuActivity,
  LuChartGantt,
  LuCircleCheck,
  LuClock,
  LuSparkles,
  LuTimer,
  LuX,
} from 'react-icons/lu';
import {
  computeGanttSegments,
  computeProcessMetrics,
} from '@/features/processes/model/ganttMetrics';
import type { ProcessStateSnapshot } from '@/features/processes/model/types';

interface GanttChartPanelProps {
  snapshot: ProcessStateSnapshot;
  selectedPid: number | null;
  onSelectPid?: (pid: number) => void;
  onClose?: () => void;
  embedded?: boolean;
}

const PID_COLORS: readonly string[] = [
  '#38bdf8', // P1: sky blue
  '#22c55e', // P2: green
  '#a855f7', // P3: purple
  '#f59e0b', // P4: amber
  '#ec4899', // P5: pink
  '#06b6d4', // P6: cyan
  '#10b981', // P7: emerald
  '#8b5cf6', // P8: violet
];

function getProcessColor(pid: number | null): string {
  if (pid === null) return '#475569'; // IDLE
  const idx = (pid - 1) % PID_COLORS.length;
  return PID_COLORS[idx] ?? '#38bdf8';
}

export const GanttChartPanel: React.FC<GanttChartPanelProps> = ({
  snapshot,
  selectedPid,
  onSelectPid,
  onClose,
  embedded = false,
}) => {
  const { segments, rows, summary } = useMemo(() => {
    const segs = computeGanttSegments(snapshot.timeline, snapshot.current_time);
    const { rows: r, summary: s } = computeProcessMetrics(snapshot);
    return { segments: segs, rows: r, summary: s };
  }, [snapshot]);

  const totalDuration = Math.max(1, summary.totalTime);

  return (
    <div className={`gantt-panel-card ${embedded ? 'is-embedded' : ''}`.trim()} id="gantt-panel">
      {/* 1. Header con Métricas Clave de la Cátedra */}
      <div className="gantt-panel-header">
        <div className="gantt-title-wrap">
          <LuChartGantt />
          <div>
            <h3>Gráfica de Gantt y Métricas de Planificación</h3>
            {!embedded && (
              <span className="gantt-sub">
                Criterios de optimización canónicos de la cátedra (Capítulo 5) · 1 tick = 1 unidad
                discreta de CPU
              </span>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              className="btn-modal-close gantt-close-btn"
              id="btn-close-gantt"
              aria-label="Cerrar Gráfica de Gantt"
              onClick={onClose}
            >
              <LuX />
            </button>
          )}
        </div>

        {/* Métricas de Evaluación en Chips */}
        <div className="gantt-metrics-pills">
          <div
            className="metric-pill"
            title="Rendimiento (Throughput): procesos completados por ciclo de reloj"
          >
            <span className="pill-label">
              <LuActivity /> Rendimiento:
            </span>
            <strong className="pill-val">
              {summary.throughput} <small>proc/t</small>
            </strong>
          </div>

          <div
            className="metric-pill pill-highlight"
            title="Tiempo promedio de espera: suma de intervalos esperando en READY dividida entre procesos completados"
          >
            <span className="pill-label">
              <LuClock /> Espera media (T̄e):
            </span>
            <strong className="pill-val val-cyan">
              {summary.averageWaitingTime !== null ? `${summary.averageWaitingTime}t` : '—'}
            </strong>
          </div>

          <div
            className="metric-pill pill-highlight"
            title="Tiempo promedio de vuelta (Turnaround): tiempo total desde llegada hasta finalización dividida entre procesos completados"
          >
            <span className="pill-label">
              <LuTimer /> Vuelta media (T̄v):
            </span>
            <strong className="pill-val val-purple">
              {summary.averageTurnaroundTime !== null ? `${summary.averageTurnaroundTime}t` : '—'}
            </strong>
          </div>
        </div>
      </div>

      {/* 2. Visualización de la Barra de Gantt */}
      <div className="gantt-chart-section">
        <div className="gantt-track-label">
          <span>Cronograma de Asignación en CPU</span>
          <span
            className="gantt-total-clock"
            title="1 tick equivale a 1 unidad discreta de tiempo de CPU (como las unidades o ms de los diagramas de Gantt de cátedra)"
          >
            Reloj actual: <strong>{snapshot.current_time} ticks</strong>
          </span>
        </div>

        {segments.length === 0 ? (
          <div className="gantt-empty-state">
            <LuSparkles />
            <p>
              La CPU aún no ha consumido ciclos de reloj. Avanza con el botón{' '}
              <strong>Paso a paso</strong> o realiza un <strong>Tick CPU</strong> para observar cómo
              se dibuja la Gráfica de Gantt.
            </p>
          </div>
        ) : (
          <div className="gantt-bar-wrap">
            {/* Barra horizontal continua */}
            <div className="gantt-bar-track">
              {segments.map((seg, i) => {
                const widthPct = (seg.duration / totalDuration) * 100;
                const isCurrentRunning = snapshot.running === seg.pid && i === segments.length - 1;
                const isSelected = selectedPid === seg.pid;
                const color = getProcessColor(seg.pid);

                return (
                  <button
                    type="button"
                    key={`gantt-seg-${i}`}
                    className={`gantt-segment ${isCurrentRunning ? 'seg-active' : ''} ${
                      isSelected ? 'seg-selected' : ''
                    } ${seg.pid === null ? 'seg-idle' : ''}`}
                    style={{
                      width: `${widthPct}%`,
                      borderTopColor: color,
                      background:
                        seg.pid === null
                          ? 'rgba(30, 41, 59, 0.4)'
                          : `linear-gradient(180deg, ${color}22 0%, ${color}0d 100%)`,
                    }}
                    onClick={() => seg.pid && onSelectPid?.(seg.pid)}
                    title={
                      seg.pid === null
                        ? `CPU Inactiva (IDLE): [${seg.startTime} → ${seg.endTime}] (${seg.duration}t)`
                        : `Proceso P${seg.pid}: [${seg.startTime} → ${seg.endTime}] (${seg.duration} ticks)`
                    }
                  >
                    <div className="seg-content">
                      <span
                        className="seg-pid"
                        style={{ color: seg.pid === null ? '#94a3b8' : color }}
                      >
                        {seg.pid === null ? 'IDLE' : `P${seg.pid}`}
                      </span>
                      <span className="seg-duration">{seg.duration}t</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Eje de Tiempo con Marcas Numéricas de la Cátedra */}
            <div className="gantt-timeline-axis">
              <span className="axis-mark mark-0" style={{ left: '0%' }}>
                0
              </span>
              {segments.map((seg, i) => {
                const markPct = (seg.endTime / totalDuration) * 100;
                return (
                  <span
                    key={`axis-mark-${i}`}
                    className="axis-mark"
                    style={{ left: `${markPct}%` }}
                  >
                    {seg.endTime}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Tabla Canónica de Métricas de Examen */}
      <div className="gantt-table-section">
        <div className="table-header-group">
          <h4>
            <LuTimer /> Desglose Analítico de Procesos (Tabla de Evaluación)
          </h4>
          <span className="table-formula-hint">
            Fórmulas de la cátedra:{' '}
            <strong>
              T<sub>v</sub> = F − L
            </strong>{' '}
            ·{' '}
            <strong>
              T<sub>e</sub> = T<sub>v</sub> − C
            </strong>
          </span>
        </div>

        <div className="gantt-table-container">
          <table className="gantt-metrics-table">
            <thead>
              <tr>
                <th>Proceso</th>
                <th title="Instante de llegada / admisión (L)">Llegada (L)</th>
                <th title="Uso total de CPU / Ráfaga (C)">Ráfaga (C)</th>
                <th title="Instante de finalización en TERMINATED (F)">Fin (F)</th>
                <th title="Tiempo total que el proceso esperó en la cola READY">
                  Espera (T<sub>e</sub>)
                </th>
                <th title="Tiempo total de vuelta / estancia (Turnaround)">
                  Vuelta (T<sub>v</sub>)
                </th>
                <th title="Tiempo hasta recibir CPU por primera vez">Respuesta (R)</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="table-empty">
                    Sin procesos registrados en la simulación.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isSelected = selectedPid === row.pid;
                  const isRunning = snapshot.running === row.pid;
                  const pcbState = snapshot.pcbs[row.pid]?.state;
                  const color = getProcessColor(row.pid);
                  const stateLabel = row.isCompleted
                    ? 'Terminado'
                    : isRunning
                      ? 'Corriendo'
                      : pcbState === 'WAITING'
                        ? 'Esperando'
                        : pcbState === 'NEW'
                          ? 'Nuevo'
                          : 'En cola';
                  const stateClass = row.isCompleted
                    ? 'terminated'
                    : isRunning
                      ? 'running'
                      : 'ready';

                  return (
                    <tr
                      key={`metric-row-${row.pid}`}
                      className={`${isSelected ? 'row-selected' : ''} ${
                        isRunning ? 'row-running' : ''
                      }`}
                      onClick={() => onSelectPid?.(row.pid)}
                    >
                      <td className="cell-proc">
                        <span className="cell-proc-inner">
                          <span className="table-proc-dot" style={{ background: color }} />
                          <strong>P{row.pid}</strong>
                        </span>
                      </td>
                      <td>{row.arrivalTime}</td>
                      <td>
                        <strong>{row.burstTime}t</strong>{' '}
                        <small className="cell-sub">
                          ({row.cpuTimeUsed}/{row.burstTime})
                        </small>
                      </td>
                      <td>
                        {row.completionTime !== null ? (
                          <span className="badge-time-fin">{row.completionTime}</span>
                        ) : (
                          <span className="cell-muted">—</span>
                        )}
                      </td>
                      <td>
                        {row.waitingTime !== null ? (
                          <strong className="cell-val-wait">{row.waitingTime}t</strong>
                        ) : (
                          <span className="cell-muted">—</span>
                        )}
                      </td>
                      <td>
                        {row.turnaroundTime !== null ? (
                          <strong className="cell-val-turnaround">{row.turnaroundTime}t</strong>
                        ) : (
                          <span className="cell-muted">—</span>
                        )}
                      </td>
                      <td>
                        {row.responseTime !== null ? (
                          <span>{row.responseTime}t</span>
                        ) : (
                          <span className="cell-muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge-table-state state-${stateClass}`}>
                          {stateLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="tfoot-average-row">
                  <td colSpan={4} className="cell-avg-label">
                    <span className="cell-avg-inner">
                      <LuCircleCheck /> Promedios del Sistema (n = {summary.completedCount} /{' '}
                      {summary.totalCount}):
                    </span>
                  </td>
                  <td className="cell-avg-val val-cyan" title="Tiempo promedio de espera">
                    <strong>
                      {summary.averageWaitingTime !== null ? `${summary.averageWaitingTime}t` : '—'}
                    </strong>
                  </td>
                  <td className="cell-avg-val val-purple" title="Tiempo promedio de vuelta">
                    <strong>
                      {summary.averageTurnaroundTime !== null
                        ? `${summary.averageTurnaroundTime}t`
                        : '—'}
                    </strong>
                  </td>
                  <td className="cell-avg-val" title="Tiempo promedio de respuesta">
                    <strong>
                      {summary.averageResponseTime !== null
                        ? `${summary.averageResponseTime}t`
                        : '—'}
                    </strong>
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
