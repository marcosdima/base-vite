import { LuChartGantt, LuCircleCheck, LuMessageSquare } from 'react-icons/lu';
import type { ProcessPreset } from '@/features/processes/model/types';

export interface ProcessNarrationBarProps {
  narration: { tag: string; text: string };
  isDemoFinished: boolean;
  isSimulationFinished: boolean;
  inlinePresetChoices: readonly ProcessPreset[];
  activePresetId: string | null;
  showGanttButton: boolean;
  showInlineGantt: boolean;
  formulaBanner?: { label: string; formula: string; note: string };
  onSelectPreset: (preset: ProcessPreset) => void;
  onOpenGantt: () => void;
}

export function ProcessNarrationBar({
  narration,
  isDemoFinished,
  isSimulationFinished,
  inlinePresetChoices,
  activePresetId,
  showGanttButton,
  showInlineGantt,
  formulaBanner,
  onSelectPreset,
  onOpenGantt,
}: ProcessNarrationBarProps) {
  const hasAnyHeaderAction =
    (showGanttButton && !showInlineGantt) || inlinePresetChoices.length > 0;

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
