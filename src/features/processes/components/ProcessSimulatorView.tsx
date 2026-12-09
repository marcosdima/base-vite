import { useEffect, useMemo, useRef, useState } from 'react';
import { COURSE_PRESETS } from '@/features/processes/model/demoScripts';
import type {
  DemoStep,
  ProcessControlBlock,
  ProcessPreset,
  SchedulingAlgorithm,
} from '@/features/processes/model/types';
import { useDiagramArrowsAndMotion } from '../hooks/useDiagramArrowsAndMotion';
import { useProcessDemoController } from '../hooks/useProcessDemoController';
import { useProcessManualController } from '../hooks/useProcessManualController';
import { AlertDialog } from './AlertDialog';
import { CanonicalPcbCard } from './CanonicalPcbCard';
import { ContextSwitchModal } from './ContextSwitchModal';
import { GanttChartPanel } from './GanttChartPanel';
import { LiveContextSwitchPanel } from './LiveContextSwitchPanel';
import { ProcessControlFooter } from './ProcessControlFooter';
import { ProcessNarrationBar } from './ProcessNarrationBar';
import { ProcessStateDiagram } from './ProcessStateDiagram';
import { TheoryModal, type TheoryTab } from './TheoryModal';

export interface ProcessSimulatorViewProps {
  /** Modo compacto/embebido para diapositivas: oculta selectores y controles generales por defecto. */
  embedded?: boolean;
  /** Variante especializada de la ventana embebida en la presentación. */
  embeddedView?: 'default' | 'context-switch' | 'scheduling';
  /** Algoritmo inicial cuando no se especifica un preset. */
  initialAlgorithm?: SchedulingAlgorithm;
  /** ID de preset de cátedra a cargar al montar (ej. 'convoy-fcfs'). */
  initialPresetId?: string | null;
  /** Presets de cátedra ofrecidos como pestañas directas en modo embebido. */
  presetOptions?: readonly string[];
  /** PID inicialmente seleccionado en el inspector PCB. */
  initialSelectedPid?: number | null;
  /** Mantiene el inspector PCB siempre visible en un split fijo sin saltos de layout. */
  pinInspectorPanel?: boolean;
  /** Muestra la ráfaga restante dentro de los tokens (útil en FCFS/SJF/SRTF). */
  showBurstBadgeInTokens?: boolean;
  /** Fórmula matemática breve opcional para mostrar en cabecera del modo scheduling. */
  formulaBanner?: { label: string; formula: string; note: string };
  /** Modo inicial de operación. */
  initialMode?: 'demo' | 'manual';
  /** Muestra la barra superior de algoritmos, presets y cambio de modo. */
  showSchedulerBar?: boolean;
  /** Muestra el selector de velocidad de reproducción en modo demo. */
  showSpeedControl?: boolean;
  /** Muestra el botón de Gráfica de Gantt en la cabecera. */
  showGanttButton?: boolean;
  /** Muestra el botón de Cambio de Contexto en la cabecera. */
  showContextSwitchButton?: boolean;
  /** Muestra el botón de Guía del Planificador en la cabecera. */
  showTheoryButton?: boolean;
  /** Permite abrir el inspector lateral de PCB al hacer clic en un proceso. */
  allowPcbInspector?: boolean;
  /** Desactiva atajos ArrowLeft/ArrowRight del simulador (útil dentro de un deck). */
  disableKeyboardShortcuts?: boolean;
  /** Guion específico opcional en modo demo (para rutinas cortas enfocadas). */
  customScript?: readonly DemoStep[];
}

export function ProcessSimulatorView({
  embedded = false,
  embeddedView = 'default',
  initialAlgorithm = 'FCFS',
  initialPresetId = null,
  presetOptions,
  initialSelectedPid = null,
  pinInspectorPanel = false,
  showBurstBadgeInTokens = embeddedView === 'scheduling',
  formulaBanner,
  initialMode = 'demo',
  showSchedulerBar = !embedded,
  showSpeedControl = !embedded,
  showGanttButton = !embedded,
  showContextSwitchButton = !embedded,
  showTheoryButton = !embedded,
  allowPcbInspector = true,
  disableKeyboardShortcuts = embedded,
  customScript,
}: ProcessSimulatorViewProps = {}) {
  const initialPreset = initialPresetId
    ? (COURSE_PRESETS.find((p) => p.id === initialPresetId) ?? null)
    : null;
  const customScriptAlgo = customScript?.[0]?.events.find((evt) => evt.type === 'set_algorithm')
    ?.payload?.algorithm;
  const resolvedInitialAlgorithm =
    customScriptAlgo ?? (initialPreset ? initialPreset.algorithm : initialAlgorithm);

  const [mode, setMode] = useState<'demo' | 'manual'>(initialMode);
  const [algorithm, setAlgorithm] = useState<SchedulingAlgorithm>(resolvedInitialAlgorithm);
  const [activePresetId, setActivePresetId] = useState<string | null>(initialPreset?.id ?? null);
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);
  const [selectedPid, setSelectedPid] = useState<number | null>(initialSelectedPid);

  const [isTheoryOpen, setIsTheoryOpen] = useState<boolean>(false);
  const [isContextSwitchOpen, setIsContextSwitchOpen] = useState<boolean>(false);
  const [isGanttOpen, setIsGanttOpen] = useState<boolean>(false);
  const [theoryTab, setTheoryTab] = useState<TheoryTab>('fcfs');

  const demo = useProcessDemoController({
    enabled: mode === 'demo',
    algorithm,
    activePresetId,
    customScript,
  });

  const manual = useProcessManualController(resolvedInitialAlgorithm);

  const activeSnapshot = mode === 'demo' ? demo.demoSnapshot : manual.manualSnapshot;
  const activeTransition = mode === 'demo' ? demo.demoTransition : manual.manualActiveTransition;
  const narration = mode === 'demo' ? demo.demoNarration : manual.manualNarration;

  const processesByState = useMemo(() => {
    const newList = Object.values(activeSnapshot.pcbs).filter((p) => p.state === 'NEW');
    const readyList = activeSnapshot.ready_queue
      .map((pid) => activeSnapshot.pcbs[pid])
      .filter((p): p is ProcessControlBlock => Boolean(p));
    const runningList =
      activeSnapshot.running !== null && activeSnapshot.pcbs[activeSnapshot.running]
        ? [activeSnapshot.pcbs[activeSnapshot.running]!]
        : [];
    const waitingList = activeSnapshot.waiting_queue
      .map((pid) => activeSnapshot.pcbs[pid])
      .filter((p): p is ProcessControlBlock => Boolean(p));
    const terminatedList = activeSnapshot.terminated
      .map((pid) => activeSnapshot.pcbs[pid])
      .filter((p): p is ProcessControlBlock => Boolean(p));

    return {
      NEW: newList,
      READY: readyList,
      RUNNING: runningList,
      WAITING: waitingList,
      TERMINATED: terminatedList,
    };
  }, [activeSnapshot]);

  const effectiveSelectedPid =
    selectedPid !== null && activeSnapshot.pcbs[selectedPid]
      ? selectedPid
      : pinInspectorPanel
        ? (Object.values(activeSnapshot.pcbs)[0]?.pid ?? null)
        : null;

  const selectedPcb =
    allowPcbInspector && effectiveSelectedPid !== null
      ? activeSnapshot.pcbs[effectiveSelectedPid]
      : null;

  const { svgRef, diagramWrapRef, arrows, registerNodeRef, registerTokenRef } =
    useDiagramArrowsAndMotion(
      activeSnapshot,
      `${Boolean(selectedPcb)}-${activePresetId ?? ''}-${embeddedView}`,
    );

  const isSimulationFinished =
    mode === 'demo'
      ? demo.isDemoFinished
      : processesByState.TERMINATED.length > 0 &&
        processesByState.NEW.length === 0 &&
        processesByState.READY.length === 0 &&
        processesByState.RUNNING.length === 0 &&
        processesByState.WAITING.length === 0;

  const isContextSwitchHighlighted =
    mode === 'demo' ? demo.isDemoContextSwitch : manual.manualContextSwitchPulse;

  const prevTimeRef = useRef<number>(activeSnapshot.current_time);
  const [isCpuTicking, setIsCpuTicking] = useState<boolean>(false);

  useEffect(() => {
    const prevTime = prevTimeRef.current;
    prevTimeRef.current = activeSnapshot.current_time;
    if (activeSnapshot.current_time > prevTime) {
      setIsCpuTicking(true);
      const timer = setTimeout(() => setIsCpuTicking(false), 650);
      return () => clearTimeout(timer);
    }
    setIsCpuTicking(false);
    return undefined;
  }, [activeSnapshot.current_time]);

  // Keyboard shortcuts: Escape closes modals; ArrowLeft/ArrowRight step through demo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (manual.alertInfo) {
          manual.clearAlert();
          return;
        }
        if (isTheoryOpen) {
          setIsTheoryOpen(false);
          return;
        }
        if (isContextSwitchOpen) {
          setIsContextSwitchOpen(false);
          return;
        }
        if (isGanttOpen) {
          setIsGanttOpen(false);
          return;
        }
        if (isPresetsOpen) {
          setIsPresetsOpen(false);
          return;
        }
      }

      if (
        disableKeyboardShortcuts ||
        mode !== 'demo' ||
        isTheoryOpen ||
        isContextSwitchOpen ||
        isGanttOpen ||
        manual.alertInfo
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        demo.handleDemoPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        demo.handleDemoNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    disableKeyboardShortcuts,
    mode,
    isTheoryOpen,
    isContextSwitchOpen,
    isGanttOpen,
    isPresetsOpen,
    manual,
    demo,
  ]);

  const handleModeChange = (newMode: 'demo' | 'manual') => {
    demo.cancelCpuWork();
    demo.setIsPlaying(false);
    setMode(newMode);
    setActivePresetId(null);
    setIsPresetsOpen(false);
    setSelectedPid(null);
    manual.clearTransition();
  };

  const handleAlgoChange = (newAlgo: SchedulingAlgorithm) => {
    demo.cancelCpuWork();
    demo.resetDemoPlayback(0);
    setAlgorithm(newAlgo);
    setActivePresetId(null);
    setIsPresetsOpen(false);
    setSelectedPid(null);
    manual.clearTransition();
    if (mode === 'manual') {
      manual.setManualAlgorithm(newAlgo);
    }
  };

  const handleSelectPreset = (preset: ProcessPreset) => {
    demo.cancelCpuWork();
    setMode('demo');
    setAlgorithm(preset.algorithm);
    setActivePresetId(preset.id);
    setIsPresetsOpen(false);
    setSelectedPid(pinInspectorPanel ? initialSelectedPid : null);
    manual.clearTransition();
    demo.resetDemoPlayback(0);
  };

  const handleDemoReset = () => {
    demo.handleDemoReset();
    setSelectedPid(pinInspectorPanel ? initialSelectedPid : null);
  };

  const openTheoryModal = () => {
    const mappedTab: TheoryTab =
      algorithm === 'SRTF' ? 'sjf' : (algorithm.toLowerCase() as TheoryTab);
    setTheoryTab(mappedTab);
    setIsGanttOpen(false);
    setIsContextSwitchOpen(false);
    setIsTheoryOpen(true);
  };

  const inlinePresetChoices = useMemo(() => {
    if (!presetOptions || presetOptions.length === 0) return [];
    return presetOptions
      .map((id) => COURSE_PRESETS.find((p) => p.id === id))
      .filter((p): p is ProcessPreset => Boolean(p));
  }, [presetOptions]);

  const showSidePcbPanel =
    embeddedView !== 'context-switch' && (Boolean(selectedPcb) || pinInspectorPanel);
  const showContextSwitchPane = embeddedView === 'context-switch';
  const showInlineGantt = embeddedView === 'scheduling';

  return (
    <section
      className={`process-sim ${embedded ? 'is-embedded' : ''} ${
        embeddedView !== 'default' ? `view-${embeddedView}` : ''
      }`.trim()}
    >
      <ProcessNarrationBar
        narration={narration}
        isDemoFinished={demo.isDemoFinished}
        isSimulationFinished={isSimulationFinished}
        isContextSwitchHighlighted={isContextSwitchHighlighted}
        inlinePresetChoices={inlinePresetChoices}
        activePresetId={activePresetId}
        showGanttButton={showGanttButton}
        showInlineGantt={showInlineGantt}
        showContextSwitchButton={showContextSwitchButton}
        showContextSwitchPane={showContextSwitchPane}
        showTheoryButton={showTheoryButton}
        formulaBanner={formulaBanner}
        onSelectPreset={handleSelectPreset}
        onOpenGantt={() => {
          setIsTheoryOpen(false);
          setIsContextSwitchOpen(false);
          setIsGanttOpen(true);
        }}
        onOpenContextSwitch={() => {
          setIsTheoryOpen(false);
          setIsGanttOpen(false);
          setIsContextSwitchOpen(true);
        }}
        onOpenTheory={openTheoryModal}
      />

      <div className="proc-diagram-card">
        <div className={`proc-stage-layout ${showSidePcbPanel ? 'has-inspector' : ''}`.trim()}>
          <ProcessStateDiagram
            svgRef={svgRef}
            diagramWrapRef={diagramWrapRef}
            arrows={arrows}
            activeTransition={activeTransition}
            processesByState={processesByState}
            activeSnapshot={activeSnapshot}
            effectiveSelectedPid={effectiveSelectedPid}
            allowPcbInspector={allowPcbInspector}
            showBurstBadgeInTokens={showBurstBadgeInTokens}
            cpuWorkActive={Boolean(demo.cpuWork)}
            cpuWorkProgress={demo.cpuWorkProgress}
            isCpuTicking={isCpuTicking}
            registerNodeRef={registerNodeRef}
            registerTokenRef={registerTokenRef}
            onSelectPid={setSelectedPid}
          />

          <aside
            className={`pcb-inspector-panel ${selectedPcb ? '' : 'is-hidden'}`}
            id="pcb-inspector"
            aria-label="Inspector de PCB"
          >
            {selectedPcb && (
              <CanonicalPcbCard
                pcb={selectedPcb}
                algorithm={algorithm}
                quantum={activeSnapshot.quantum}
                mode={mode}
                onUpdateField={(field, delta) => {
                  if (mode === 'manual' && selectedPid !== null) {
                    manual.handleUpdatePcbField(selectedPid, field, delta);
                  }
                }}
                onClose={() => setSelectedPid(null)}
                hideCloseButton={pinInspectorPanel}
              />
            )}
          </aside>
        </div>

        {showContextSwitchPane && (
          <div className="proc-inline-cs-wrap">
            <LiveContextSwitchPanel
              snapshot={activeSnapshot}
              stepIndex={demo.demoStepIdx}
              activeTransition={activeTransition}
              cpuWorkActive={Boolean(demo.cpuWork)}
            />
          </div>
        )}

        {showInlineGantt && (
          <div className="proc-inline-gantt-wrap">
            <GanttChartPanel
              embedded
              snapshot={activeSnapshot}
              selectedPid={effectiveSelectedPid}
              onSelectPid={allowPcbInspector ? setSelectedPid : undefined}
            />
          </div>
        )}

        <ProcessControlFooter
          showSchedulerBar={showSchedulerBar}
          showSpeedControl={showSpeedControl}
          mode={mode}
          algorithm={algorithm}
          activePresetId={activePresetId}
          isPresetsOpen={isPresetsOpen}
          demoStepIdx={demo.demoStepIdx}
          totalDemoSteps={demo.currentScript.length}
          isPlaying={demo.isPlaying}
          speed={demo.speed}
          isDemoFinished={demo.isDemoFinished}
          manualClockTime={manual.manualSnapshot.current_time}
          onTogglePresets={() => setIsPresetsOpen((open) => !open)}
          onSelectPreset={handleSelectPreset}
          onChangeAlgo={handleAlgoChange}
          onChangeMode={handleModeChange}
          onDemoPrev={demo.handleDemoPrev}
          onDemoPlayToggle={demo.handleDemoPlayToggle}
          onDemoNext={demo.handleDemoNext}
          onDemoReset={handleDemoReset}
          onSetSpeed={demo.setSpeed}
          onCreateProcess={() => manual.handleCreateProcess(algorithm)}
          onManualTick={manual.handleManualTick}
          onManualReset={() => manual.handleManualReset(algorithm)}
          onManualTransition={(action) =>
            manual.handleManualTransition(action, algorithm, selectedPid)
          }
        />
      </div>

      {isGanttOpen && (
        <div className="theory-modal-backdrop" id="gantt-modal">
          <button
            type="button"
            className="modal-backdrop-dismiss"
            onClick={() => setIsGanttOpen(false)}
            aria-label="Cerrar modal de Gantt"
          />
          <div
            className="theory-modal-card gantt-modal-card"
            role="dialog"
            aria-label="Gráfica de Gantt y Métricas de Planificación"
            aria-modal="true"
          >
            <GanttChartPanel
              snapshot={activeSnapshot}
              selectedPid={selectedPid}
              onSelectPid={setSelectedPid}
              onClose={() => setIsGanttOpen(false)}
            />
          </div>
        </div>
      )}

      <TheoryModal
        isOpen={isTheoryOpen}
        activeTab={theoryTab}
        onSelectTab={setTheoryTab}
        onClose={() => setIsTheoryOpen(false)}
      />

      <AlertDialog alertInfo={manual.alertInfo} onClose={manual.clearAlert} />

      <ContextSwitchModal
        isOpen={isContextSwitchOpen}
        onClose={() => setIsContextSwitchOpen(false)}
        activePid={selectedPid ?? activeSnapshot.running}
      />
    </section>
  );
}
