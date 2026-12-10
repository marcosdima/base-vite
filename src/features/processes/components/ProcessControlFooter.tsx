import {
  LuBookmark,
  LuChevronDown,
  LuCircleCheck,
  LuCpu,
  LuGauge,
  LuHourglass,
  LuLogIn,
  LuLogOut,
  LuPause,
  LuPlay,
  LuPlus,
  LuRotateCcw,
  LuSettings2,
  LuSkipBack,
  LuSkipForward,
  LuSlidersHorizontal,
  LuTimer,
  LuTrash2,
  LuZap,
} from 'react-icons/lu';
import { MAX_MANUAL_PROCESSES } from '@/features/processes/hooks/useProcessManualController';
import { COURSE_PRESETS } from '@/features/processes/model/demoScripts';
import type { ProcessPreset, SchedulingAlgorithm } from '@/features/processes/model/types';

export interface ProcessControlFooterProps {
  showSchedulerBar: boolean;
  showSpeedControl: boolean;
  mode: 'demo' | 'manual';
  algorithm: SchedulingAlgorithm;
  activePresetId: string | null;
  isPresetsOpen: boolean;
  demoStepIdx: number;
  totalDemoSteps: number;
  isPlaying: boolean;
  isCpuWorking: boolean;
  speed: number;
  isDemoFinished: boolean;
  manualClockTime: number;
  manualProcessCount: number;
  manualAgingInterval: number | null;
  onTogglePresets: () => void;
  onSelectPreset: (preset: ProcessPreset) => void;
  onChangeAlgo: (algo: SchedulingAlgorithm) => void;
  onChangeMode: (mode: 'demo' | 'manual') => void;
  onDemoPrev: () => void;
  onDemoPlayToggle: () => void;
  onDemoNext: () => void;
  onDemoReset: () => void;
  onSetSpeed: (speed: number) => void;
  onCreateProcess: () => void;
  onManualTick: () => void;
  onManualReset: () => void;
  onToggleManualAging: () => void;
  onManualTransition: (
    action: 'admit' | 'dispatch' | 'interrupt' | 'io_wait' | 'io_complete' | 'exit',
  ) => void;
}

const ALGORITHMS: ReadonlyArray<{ id: SchedulingAlgorithm; label: string; title: string }> = [
  { id: 'FCFS', label: 'FCFS', title: 'Planificador First-Come, First-Served' },
  { id: 'RR', label: 'Round Robin', title: 'Planificador Round Robin con Quantum' },
  { id: 'SJF', label: 'SJF', title: 'Planificador Shortest Job First (No apropiativo)' },
  { id: 'SRTF', label: 'SRTF', title: 'Shortest Remaining Time First (SJF Apropiativo)' },
  { id: 'PRIORITY', label: 'Prioridades', title: 'Planificador por Prioridades' },
];

export function ProcessControlFooter({
  showSchedulerBar,
  showSpeedControl,
  mode,
  algorithm,
  activePresetId,
  isPresetsOpen,
  demoStepIdx,
  totalDemoSteps,
  isPlaying,
  isCpuWorking,
  speed,
  isDemoFinished,
  manualClockTime,
  manualProcessCount,
  manualAgingInterval,
  onTogglePresets,
  onSelectPreset,
  onChangeAlgo,
  onChangeMode,
  onDemoPrev,
  onDemoPlayToggle,
  onDemoNext,
  onDemoReset,
  onSetSpeed,
  onCreateProcess,
  onManualTick,
  onManualReset,
  onToggleManualAging,
  onManualTransition,
}: ProcessControlFooterProps) {
  return (
    <div className="proc-chart-footer">
      {showSchedulerBar && (
        <div className="footer-scheduler-bar">
          <div className="sched-algo-group">
            <span className="sched-title">
              <LuSettings2 /> Algoritmo:
            </span>
            <div className="sched-algo-buttons">
              {ALGORITHMS.map((algo) => (
                <button
                  key={algo.id}
                  type="button"
                  className={`btn-algo-chip ${algorithm === algo.id ? 'active' : ''}`}
                  onClick={() => onChangeAlgo(algo.id)}
                  title={algo.title}
                >
                  {algo.label}
                </button>
              ))}
            </div>
          </div>

          <div className="process-mode-switch">
            <div className="presets-dropdown-wrap">
              <button
                type="button"
                id="btn-presets-menu"
                className={`btn-presets-menu ${isPresetsOpen || activePresetId ? 'is-open' : ''}`}
                onClick={onTogglePresets}
                aria-expanded={isPresetsOpen}
                title="Cargar ejemplos canónicos resueltos en la cátedra"
              >
                <LuBookmark /> Presets de Cátedra <LuChevronDown />
              </button>
              {isPresetsOpen && (
                <div className="presets-popover" role="menu" aria-label="Presets de Cátedra">
                  <div className="presets-popover-title">Ejercicios de la Cátedra (Gantt)</div>
                  {COURSE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      role="menuitem"
                      className={`preset-option-btn ${activePresetId === preset.id ? 'active' : ''}`}
                      onClick={() => onSelectPreset(preset)}
                    >
                      <div className="preset-option-top">
                        <span className="preset-option-label">{preset.label}</span>
                        <span className="preset-option-badge">{preset.badge}</span>
                      </div>
                      <span className="preset-option-desc">{preset.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              id="tab-manual"
              className={`btn btn-tab ${mode === 'manual' ? 'active' : ''}`}
              aria-pressed={mode === 'manual'}
              title={
                mode === 'manual'
                  ? 'Volver al modo demostración guiada'
                  : 'Cambiar a control manual paso a paso'
              }
              onClick={() => onChangeMode(mode === 'manual' ? 'demo' : 'manual')}
            >
              <LuSlidersHorizontal /> Modo Manual
            </button>
          </div>
        </div>
      )}

      <div className="footer-ctrl-row">
        {mode === 'demo' && (
          <div className="footer-ctrl-panel" id="controls-demo">
            <div
              className="playback-transport-bar"
              role="group"
              aria-label="Controles de reproducción"
            >
              <button
                type="button"
                id="btn-prev-step"
                className="btn-transport"
                title="Retroceder un paso en el guion (←)"
                disabled={demoStepIdx === 0}
                onClick={onDemoPrev}
              >
                <LuSkipBack /> Anterior
              </button>
              <button
                type="button"
                id="btn-play"
                className={`btn-transport btn-transport-primary ${isPlaying ? 'is-playing' : ''}`}
                disabled={demoStepIdx >= totalDemoSteps - 1 && !isPlaying}
                onClick={onDemoPlayToggle}
              >
                {isPlaying ? <LuPause /> : <LuPlay />}
                <span id="btn-play-label">{isPlaying ? 'Pausar' : 'Reproducir'}</span>
              </button>
              <button
                type="button"
                id="btn-step"
                className="btn-transport btn-transport-secondary"
                title="Avanzar un paso en el guion (→)"
                disabled={demoStepIdx >= totalDemoSteps - 1}
                onClick={onDemoNext}
              >
                <LuSkipForward /> Paso a paso
              </button>
              <span className="transport-divider" aria-hidden="true" />
              <button
                type="button"
                id="btn-reset-demo"
                className={`btn-transport btn-transport-ghost ${
                  isDemoFinished ? 'is-finish-reset' : ''
                }`.trim()}
                disabled={demoStepIdx === 0 && !isPlaying && !isCpuWorking}
                title="Volver al inicio"
                onClick={onDemoReset}
              >
                <LuRotateCcw /> Reiniciar
              </button>
              <span
                className={`demo-step-counter ${isDemoFinished ? 'is-finished' : ''}`.trim()}
                aria-label="Paso actual de demostración"
              >
                Paso {demoStepIdx + 1} / {totalDemoSteps}
                {isDemoFinished ? ' · Fin' : ''}
              </span>
            </div>

            {showSpeedControl && (
              <div
                className="speed-segmented-control"
                role="group"
                aria-label="Velocidad de reproducción"
              >
                <span className="speed-label">
                  <LuGauge /> Vel:
                </span>
                <button
                  type="button"
                  className={`btn-speed-pill ${speed === 4500 ? 'active' : ''}`}
                  onClick={() => onSetSpeed(4500)}
                >
                  0.5x
                </button>
                <button
                  type="button"
                  className={`btn-speed-pill ${speed === 3000 ? 'active' : ''}`}
                  onClick={() => onSetSpeed(3000)}
                >
                  1x
                </button>
                <button
                  type="button"
                  className={`btn-speed-pill ${speed === 1600 ? 'active' : ''}`}
                  onClick={() => onSetSpeed(1600)}
                >
                  2x
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'manual' && (
          <div className="footer-ctrl-panel" id="controls-manual">
            <div className="manual-actions-cluster">
              <div className="playback-transport-bar">
                <button
                  type="button"
                  id="btn-add-proc"
                  className="btn-transport btn-transport-primary"
                  disabled={manualProcessCount >= MAX_MANUAL_PROCESSES}
                  title={
                    manualProcessCount >= MAX_MANUAL_PROCESSES
                      ? `Límite alcanzado: máximo ${MAX_MANUAL_PROCESSES} procesos simultáneos (usá Limpiar para reiniciar)`
                      : `Crear un nuevo proceso (${manualProcessCount}/${MAX_MANUAL_PROCESSES})`
                  }
                  onClick={onCreateProcess}
                >
                  <LuPlus /> Crear Proceso ({manualProcessCount}/{MAX_MANUAL_PROCESSES})
                </button>
                <button
                  type="button"
                  id="btn-tick"
                  className="btn-transport btn-transport-secondary"
                  title="Avanzar 1 ciclo de reloj en la CPU (1 tick = 1 unidad discreta de Gantt)"
                  onClick={onManualTick}
                >
                  <LuTimer /> Tick CPU (+1)
                </button>
                <span
                  className="clock-badge"
                  title="Reloj global en ticks (1 tick = 1 unidad discreta de tiempo de CPU)"
                >
                  CPU: <strong id="clock-display">{manualClockTime}</strong>
                </span>
                {algorithm === 'PRIORITY' && (
                  <button
                    type="button"
                    id="btn-toggle-aging"
                    className={`btn-transport btn-aging-toggle ${manualAgingInterval ? 'is-active' : ''}`}
                    aria-pressed={Boolean(manualAgingInterval)}
                    title="Envejecimiento (Aging): sube +1 la prioridad cada 2 ticks en READY"
                    onClick={onToggleManualAging}
                  >
                    Aging (+1/2t): {manualAgingInterval ? 'ON' : 'OFF'}
                  </button>
                )}
                <span className="transport-divider" aria-hidden="true" />
                <button
                  type="button"
                  id="btn-reset-manual"
                  className="btn-transport btn-transport-ghost"
                  title="Vaciar simulación"
                  onClick={onManualReset}
                >
                  <LuTrash2 /> Limpiar
                </button>
              </div>

              <div className="manual-transitions-row">
                <span className="trans-label">Transición:</span>
                <div className="process-action-buttons transitions-bar">
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="admit"
                    title="Admitir (NEW → READY)"
                    onClick={() => onManualTransition('admit')}
                  >
                    <LuLogIn /> Admitir
                  </button>
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="dispatch"
                    title="Despachar a la CPU según algoritmo activo"
                    onClick={() => onManualTransition('dispatch')}
                  >
                    <LuCpu /> Despachar
                  </button>
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="interrupt"
                    title="Interrumpir (RUNNING → READY)"
                    onClick={() => onManualTransition('interrupt')}
                  >
                    <LuZap /> Interrumpir
                  </button>
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="io_wait"
                    title="Espera de E/S (RUNNING → WAITING)"
                    onClick={() => onManualTransition('io_wait')}
                  >
                    <LuHourglass /> E/S espera
                  </button>
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="io_complete"
                    title="Fin de E/S (WAITING → READY)"
                    onClick={() => onManualTransition('io_complete')}
                  >
                    <LuCircleCheck /> E/S fin
                  </button>
                  <button
                    type="button"
                    className="btn btn-act"
                    data-action="exit"
                    title="Finalizar proceso (RUNNING → TERMINATED)"
                    onClick={() => onManualTransition('exit')}
                  >
                    <LuLogOut /> Salir
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
