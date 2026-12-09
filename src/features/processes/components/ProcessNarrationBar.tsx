import {
  LuArrowRightLeft,
  LuBookOpen,
  LuChartGantt,
  LuCircleCheck,
  LuMessageSquare,
} from 'react-icons/lu';
import type { ProcessPreset } from '@/features/processes/model/types';

export interface ProcessNarrationBarProps {
  narration: { tag: string; text: string };
  isDemoFinished: boolean;
  isSimulationFinished: boolean;
  isContextSwitchHighlighted: boolean;
  inlinePresetChoices: readonly ProcessPreset[];
  activePresetId: string | null;
  showGanttButton: boolean;
  showInlineGantt: boolean;
  showContextSwitchButton: boolean;
  showContextSwitchPane: boolean;
  showTheoryButton: boolean;
  formulaBanner?: { label: string; formula: string; note: string };
  onSelectPreset: (preset: ProcessPreset) => void;
  onOpenGantt: () => void;
  onOpenContextSwitch: () => void;
  onOpenTheory: () => void;
}

export function ProcessNarrationBar({
  narration,
  isDemoFinished,
  isSimulationFinished,
  isContextSwitchHighlighted,
  inlinePresetChoices,
  activePresetId,
  showGanttButton,
  showInlineGantt,
  showContextSwitchButton,
  showContextSwitchPane,
  showTheoryButton,
  formulaBanner,
  onSelectPreset,
  onOpenGantt,
  onOpenContextSwitch,
  onOpenTheory,
}: ProcessNarrationBarProps) {
  const hasAnyHeaderAction =
    showGanttButton ||
    showContextSwitchButton ||
    showTheoryButton ||
    inlinePresetChoices.length > 0;

  return (
    <div
      className={`proc-narration ${isDemoFinished ? 'is-finished' : ''}`.trim()}
      id="proc-narration"
      aria-live="polite"
    >
      <div className="proc-narration-head">
        <div className="narration-title-wrap">
          <LuMessageSquare />
          <span className="proc-narration-tag" id="narration-tag">
            {narration.tag}
          </span>
          {isDemoFinished && (
            <span className="proc-finish-badge" id="proc-finish-badge">
              <LuCircleCheck /> Secuencia finalizada
            </span>
          )}
        </div>

        {hasAnyHeaderAction && (
          <div className="narration-actions-group">
            {inlinePresetChoices.length > 0 && (
              <div className="inline-preset-switcher" role="group" aria-label="Comparar escenarios">
                {inlinePresetChoices.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`btn-inline-preset ${activePresetId === preset.id ? 'active' : ''}`}
                    onClick={() => onSelectPreset(preset)}
                    title={preset.description}
                  >
                    <span>{preset.label}</span>
                    <small>{preset.badge}</small>
                  </button>
                ))}
              </div>
            )}

            {showGanttButton && !showInlineGantt && (
              <button
                type="button"
                className={`btn-theory-info btn-gantt-info ${isSimulationFinished ? 'is-suggested' : ''}`}
                id="btn-open-gantt"
                title="Abrir Gráfica de Gantt y métricas de planificación"
                onClick={onOpenGantt}
              >
                <LuChartGantt /> Gráfica de Gantt
              </button>
            )}

            {showContextSwitchButton && !showContextSwitchPane && (
              <button
                type="button"
                className={`btn-theory-info btn-cs-info ${isContextSwitchHighlighted ? 'is-highlighted' : ''}`}
                id="btn-open-context-switch"
                title="Ver mecanismo formal de Cambio de Contexto (Context Switch)"
                onClick={onOpenContextSwitch}
              >
                <LuArrowRightLeft /> Cambio de Contexto
              </button>
            )}

            {showTheoryButton && (
              <button
                type="button"
                className="btn-theory-info"
                id="btn-open-theory"
                title="Ver guía de políticas del planificador"
                onClick={onOpenTheory}
              >
                <LuBookOpen /> Guía del Planificador
              </button>
            )}
          </div>
        )}
      </div>

      <div className="proc-narration-subrow">
        <p className="proc-narration-text" id="narration-text">
          {narration.text}
        </p>
        {formulaBanner && (
          <div className="proc-formula-chip" title={formulaBanner.note}>
            <span className="formula-chip-lbl">{formulaBanner.label}:</span>
            <code>{formulaBanner.formula}</code>
            <span className="formula-chip-note">{formulaBanner.note}</span>
          </div>
        )}
      </div>
    </div>
  );
}
