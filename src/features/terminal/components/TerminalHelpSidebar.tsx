import { LuCpu, LuFolderTree, LuInfo, LuPlay, LuTerminal, LuX } from 'react-icons/lu';
import type { FilesystemStats } from '@/features/os/filesystem';
import type { SchedulingAlgorithm } from '@/features/processes/model/types';
import type { ActionFeedback } from '../commands/fsCommands';
import { CONSOLE_SHORTCUTS, FILE_SHORTCUTS, PROCESS_SHORTCUTS } from '../data/shortcuts';

interface TerminalHelpSidebarProps {
  id?: string;
  cwd: string;
  fsStats: FilesystemStats;
  procStats: {
    running: number | null;
    algorithm: SchedulingAlgorithm;
    currentTime: number;
  };
  lastAction: ActionFeedback;
  onRunShortcut: (command: string) => void;
  onClose?: () => void;
}

export function TerminalHelpSidebar({
  id,
  cwd,
  fsStats,
  procStats,
  lastAction,
  onRunShortcut,
  onClose,
}: TerminalHelpSidebarProps) {
  return (
    <aside id={id} className="terminal-help-panel" aria-label="Ayuda visual de la terminal">
      <div className="terminal-help-header">
        <div className="terminal-help-title">
          <LuInfo />
          <span>Ayuda visual</span>
        </div>
        <div className="terminal-help-header-actions">
          <span className="terminal-help-badge">UNIX / POSIX</span>
          {onClose && (
            <button
              type="button"
              className="terminal-help-close"
              aria-label="Cerrar ayuda visual"
              title="Cerrar ayuda visual"
              onClick={onClose}
            >
              <LuX aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="terminal-live-grid">
        <div className="terminal-live-stat">
          <span className="terminal-live-label">Directorio</span>
          <span className="terminal-live-value" title={cwd}>
            {cwd}
          </span>
        </div>
        <div className="terminal-live-stat">
          <span className="terminal-live-label">Inodos</span>
          <span className="terminal-live-value">
            {fsStats.usedInodes}/{fsStats.inodes} usados
          </span>
        </div>
        <div className="terminal-live-stat">
          <span className="terminal-live-label">CPU</span>
          <span className="terminal-live-value">
            {procStats.running !== null ? `P${procStats.running} (RUNNING)` : 'Libre'}
          </span>
        </div>
        <div className="terminal-live-stat">
          <span className="terminal-live-label">Planificador</span>
          <span className="terminal-live-value">
            {procStats.algorithm} · t={procStats.currentTime}
          </span>
        </div>
      </div>

      <div className="terminal-action-card" aria-live="polite">
        <span className="terminal-action-eyebrow">Última acción · {lastAction.command}</span>
        <strong className="terminal-action-title">{lastAction.title}</strong>
        <p className="terminal-action-detail">{lastAction.detail}</p>
      </div>

      <div className="terminal-shortcuts-group">
        <div className="terminal-group-label">
          <LuFolderTree /> Archivos e Inodos
        </div>
        <div className="terminal-chips-list">
          {FILE_SHORTCUTS.map((item) => (
            <button
              key={item.command}
              type="button"
              className="terminal-cmd-chip"
              title={item.hint}
              onClick={() => onRunShortcut(item.command)}
            >
              <LuPlay aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="terminal-shortcuts-group">
        <div className="terminal-group-label">
          <LuCpu /> Procesos y Planificador
        </div>
        <div className="terminal-chips-list">
          {PROCESS_SHORTCUTS.map((item) => (
            <button
              key={item.command}
              type="button"
              className="terminal-cmd-chip"
              title={item.hint}
              onClick={() => onRunShortcut(item.command)}
            >
              <LuPlay aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="terminal-shortcuts-group">
        <div className="terminal-group-label">
          <LuTerminal /> Consola
        </div>
        <div className="terminal-chips-list">
          {CONSOLE_SHORTCUTS.map((item) => (
            <button
              key={item.command}
              type="button"
              className="terminal-cmd-chip"
              title={item.hint}
              onClick={() => onRunShortcut(item.command)}
            >
              <LuPlay aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="terminal-help-footer">
        Escribí <code>help</code> en la consola para ver toda la lista de comandos, o usá ↑ / ↓ para
        repetir comandos anteriores.
      </div>
    </aside>
  );
}
